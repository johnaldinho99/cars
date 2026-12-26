// The chat: answers questions about one car, and nothing else.
// 1. The gate reads the question and the list of contents. It says no to everything that is not
//    about the car, and otherwise chooses which sections of the manuals and which parts of the
//    car are needed.
// 2. The answer is written from those and the car's own facts, with references to pages and links
//    to parts.
// The key stays here on the server. The page gets the answer as one JSON event per line.
import Anthropic from '@anthropic-ai/sdk';
import { snippet } from '../manuals/search.js';
import { asContent, carDocuments, partDocuments, placeOf, searchOwn, sectionDocuments } from './documents.js';
import { GATE_SCHEMA, MAX_PARTS, MAX_SECTIONS, answerRules, cannotAnswer, contents, gateQuestion, gateRules, offTopic } from './prompts.js';

export const DEFAULT_MODEL = 'claude-opus-5-6';
const DEFAULT_EFFORT = 'low'; // for the answer, the gate is always low

export const LIMITS = {
  bodyBytes: 60_000,
  messages: 10, // the latest ones are sent on, older ones are forgotten
  question: 1000, // characters
  answer: 6000, // characters of an earlier answer
  sectionChars: 24_000, // of manual text per question
  perPart: 5, // hits in the list of parts for each name that the gate gives
  parts: 50,
  questions: 40, // per ten minutes, so that a mistake cannot empty the account
  window: 10 * 60_000,
};

// If the model's safety filter stops a question by mistake, another model gets to try.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };

class ChatError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

let asked = [];
export const resetLimit = () => (asked = []);
function countQuestion(now = Date.now()) {
  asked = asked.filter((t) => now - t < LIMITS.window);
  if (asked.length >= LIMITS.questions) throw new ChatError(429, 'too_many');
  asked.push(now);
}

/** Other pages in the same browser must not be able to use the chat, or the money behind it. */
function checkSender(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) throw new ChatError(403, 'forbidden');
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw new ChatError(415, 'unsupported_media_type');
}

async function readMessages(request) {
  const raw = await request.text();
  if (raw.length > LIMITS.bodyBytes) throw new ChatError(413, 'too_long');
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new ChatError(400, 'invalid');
  }
  if (typeof body?.car !== 'string' || !Array.isArray(body.messages)) throw new ChatError(400, 'invalid');
  const messages = body.messages.slice(-LIMITS.messages).map((m) => {
    if (!['user', 'assistant'].includes(m?.role) || typeof m.content !== 'string' || !m.content.trim()) throw new ChatError(400, 'invalid');
    if (m.content.length > (m.role === 'user' ? LIMITS.question : LIMITS.answer)) throw new ChatError(413, 'too_long');
    return { role: m.role, content: m.content.trim() };
  });
  while (messages[0]?.role === 'assistant') messages.shift();
  if (messages.at(-1)?.role !== 'user') throw new ChatError(400, 'invalid');
  return { carId: body.car, messages };
}

/** What went wrong, as a word that the page has a text for. */
function errorCode(err, log) {
  if (err instanceof ChatError) return err.code;
  if (err instanceof Anthropic.RateLimitError || err instanceof Anthropic.OverloadedError) return 'busy';
  if (err instanceof Anthropic.APIConnectionError) return 'no_connection';
  log.error(`chatt: ${err.status ?? ''} ${err.message}`.trim());
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) return 'bad_key';
  if (err instanceof Anthropic.PaymentRequiredError) return 'no_money';
  return 'failed';
}

const usageLine = (step, message) => {
  const u = message.usage ?? {};
  return `chatt ${step}: ${message.model}, in ${u.input_tokens ?? 0} (cache läst ${u.cache_read_input_tokens ?? 0}, skriven ${u.cache_creation_input_tokens ?? 0}), ut ${u.output_tokens ?? 0}`;
};

/** Step 1. Returns { inScope, sections, parts }, where parts are names in the gate's own words. */
export async function gate({ client, model, library, messages, signal, log = console }) {
  const params = {
    model,
    max_tokens: 3000,
    system: [{ type: 'text', text: `${gateRules(library.car)}\n\n${contents(library.articles)}`, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: gateQuestion(messages) }],
    output_config: { effort: 'low', format: { type: 'json_schema', schema: GATE_SCHEMA } },
    ...FALLBACK,
  };
  for (let attempt = 1; attempt <= 2; attempt++) {
    const message = await client.beta.messages.create(params, { signal });
    log.log(usageLine('grind', message));
    if (message.stop_reason === 'refusal') return { inScope: false, sections: [], parts: [] };
    if (message.stop_reason !== 'end_turn') continue; // an unfinished decision is no decision
    const { in_scope, sections, parts } = JSON.parse(message.content.findLast((b) => b.type === 'text').text);
    return { inScope: in_scope === true, sections, parts };
  }
  throw new ChatError(502, 'failed');
}

/** The sections that the gate chose, and the two best hits in the ordinary search. */
export function pickArticles(library, question, sections) {
  const byNumber = new Map(library.articles.map((a) => [a.n, a]));
  const chosen = sections.map((n) => byNumber.get(n)).filter(Boolean).slice(0, MAX_SECTIONS);
  const found = library.search(question, 2).map((hit) => hit.article);
  let room = LIMITS.sectionChars;
  return [...new Set([...chosen, ...found])].filter((a) => (room -= a.text.length) >= 0);
}

/** The parts that the gate named, and those that earlier answers have links to. */
export function pickParts({ parts }, messages, names) {
  const named = names.slice(0, MAX_PARTS).flatMap((name) => parts.find(name, LIMITS.perPart));
  const linked = messages.filter((m) => m.role === 'assistant').flatMap((m) => [...m.content.matchAll(/\(del:(\w+)\)/g)].map(([, id]) => parts.byId.get(id)));
  return [...new Set([...named, ...linked])].filter(Boolean).slice(0, LIMITS.parts);
}

/** Step 2. Sends the answer bit by bit. */
async function answer({ client, model, effort, library, messages, articles, parts, send, signal, log, today }) {
  const own = carDocuments(library.car);
  const documents = [...own, ...sectionDocuments(articles), ...partDocuments(parts, library.car)];
  const content = documents.map(asContent);
  if (own.length) content[own.length - 1].cache_control = { type: 'ephemeral' }; // the car's own papers are the same every time
  const stream = client.beta.messages.stream({
    model,
    max_tokens: 10_000, // the thinking counts too
    system: answerRules(library.car),
    messages: [
      ...(own.length ? [{ role: 'user', content: content.slice(0, own.length) }] : []),
      ...messages.slice(0, -1),
      { role: 'user', content: [...content.slice(own.length), { type: 'text', text: `Dagens datum är ${today}.` }, { type: 'text', text: messages.at(-1).content }] },
    ],
    output_config: { effort },
    ...FALLBACK,
  }, { signal });

  let text = '';
  let places = new Map();
  for await (const event of stream) {
    if (event.type === 'content_block_start') {
      text = '';
      places = new Map();
    } else if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      text += event.delta.text;
      send({ type: 'text', text: event.delta.text });
    } else if (event.type === 'content_block_delta' && event.delta.type === 'citations_delta') {
      const place = placeOf(event.delta.citation, documents);
      if (place) places.set(JSON.stringify(place), place);
    } else if (event.type === 'content_block_stop') {
      // A part that the statement itself links to needs no reference after it.
      const shown = [...places.values()].filter(({ id }) => !text.includes(`(del:${id})`));
      if (shown.length) send({ type: 'sources', places: shown });
    }
  }
  const message = await stream.finalMessage();
  log.log(usageLine('svar', message));
  if (message.stop_reason === 'refusal') return send({ type: 'replace', text: cannotAnswer(library.car) });
  if (message.stop_reason === 'max_tokens') send({ type: 'text', text: '\n\nSvaret blev för långt och tog slut här. Fråga om en del i taget.' });
}

/** Without a key: the best hits in the car's papers, manuals and parts, so that the panel is useful anyway. */
function searchOnly(library, question, send) {
  const hits = [
    ...searchOwn(library.car, question, 2),
    ...library.search(question, 3).map(({ article: a, stems }) => ({ title: a.title, text: a.text, stems, from: { kind: 'page', book: a.book, page: a.page } })),
  ];
  send({
    type: 'search_only',
    hits: hits.map(({ title, text, from, stems }) => ({ title, place: from, snippet: snippet(text, stems, 220) })),
    parts: library.parts.find(question, 4, { named: true }).map((entry) => entry.parts[0]),
  });
}

/** Runs the work and sends what it says as one JSON event per line. */
function eventStream(work, { cancel, log }) {
  const encoder = new TextEncoder();
  let open = true;
  const body = new ReadableStream({
    async start(controller) {
      const send = (event) => open && controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        await work(send);
        send({ type: 'done' });
      } catch (err) {
        if (open) send({ type: 'error', code: errorCode(err, log) });
      }
      if (open) controller.close();
      open = false;
    },
    cancel() {
      open = false;
      cancel();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

const newClient = (apiKey) => new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 });

/**
 * POST { car, messages: [{ role, content }] }.
 * @param {object} deps env, getLibrary(carId), and for tests: createClient(key), log, today
 */
export async function handleChat(request, { env, getLibrary, createClient = newClient, log = console, today = new Date().toLocaleDateString('sv-SE') }) {
  try {
    checkSender(request);
    const { carId, messages } = await readMessages(request);
    const library = await getLibrary(carId);
    if (!library) throw new ChatError(404, 'unknown_car');
    const question = messages.at(-1).content;
    const key = env.ANTHROPIC_API_KEY?.trim();
    const stop = new AbortController();
    const options = { cancel: () => stop.abort(), log };
    if (!key) return eventStream(async (send) => searchOnly(library, question, send), options);

    countQuestion();
    const base = { client: createClient(key), model: env.CHAT_MODEL?.trim() || DEFAULT_MODEL, library, messages, signal: stop.signal, log };
    return eventStream(async (send) => {
      const { inScope, sections, parts: names } = await gate(base);
      if (!inScope) return send({ type: 'replace', text: offTopic(library.car), offTopic: true });
      const articles = pickArticles(library, question, sections);
      const parts = pickParts(library, messages, names);
      // The page only makes links of parts that it has been told about here.
      send({ type: 'reading', sections: articles.map(({ title, book, page }) => ({ title, book, page })), parts: parts.flatMap((entry) => entry.parts) });
      await answer({ ...base, effort: env.CHAT_EFFORT?.trim() || DEFAULT_EFFORT, articles, parts, send, today });
    }, options);
  } catch (err) {
    return json(err.status ?? 500, { error: errorCode(err, log) });
  }
}
