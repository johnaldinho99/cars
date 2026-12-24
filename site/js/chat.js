// The chat panel. Each question stands as a heading with its answer below. Every statement in an
// answer is followed by a link to the page it comes from, and the parts it names are links too.
import { fill, getJson, h, icon } from './dom.js';
import { pageLink, partLink, phone, to } from './links.js';
import { highlighted } from './manual.js';
import { markAt, markdown, withoutHalfLink } from './markdown.js';

const QUESTIONS = ['Vilket däcktryck ska jag ha?', 'Hur byter jag halvljuslampa?', 'Vad betyder varningslamporna?', 'När ska bilen besiktas?'];
const ERRORS = {
  busy: 'Claude har mycket att göra just nu. Vänta en stund och fråga igen.',
  no_connection: 'Servern får ingen kontakt med Claude. Kontrollera nätet och fråga igen.',
  bad_key: 'Claude godkände inte API-nyckeln. Kontrollera ANTHROPIC_API_KEY i .env och starta om servern.',
  no_money: 'Kontot hos Anthropic är tomt. Fyll på under Billing i Claude Console.',
  too_many: 'Det blev många frågor på kort tid. Vänta tio minuter och fråga igen.',
  too_long: 'Frågan är för lång. Korta ned den.',
  no_server: 'Servern svarar inte. Starta den med npm start och fråga igen.',
  failed: 'Svaret kom inte fram. Fråga igen.',
};

/** @param {HTMLElement} panel @param {object} on toggled() when the panel opens or closes */
export function createChat(panel, on) {
  const talks = new Map(); // car id -> the questions and answers about it
  let car = null;
  let talk = [];
  let working = null; // stops the answer that is being written
  let ready = null; // whether the server has a key

  const title = h('h2');
  const clear = h('button', { type: 'button', class: 'link-button', onclick: () => {
    working?.abort();
    talk.length = 0;
    draw();
    field.focus();
  } }, 'Börja om');
  const log = h('div', { class: 'chat-log', role: 'log', 'aria-label': 'Frågor och svar' });
  const field = h('textarea', { id: 'question', rows: 1, maxlength: 1000, placeholder: 'Skriv en fråga', oninput: () => fit(), onkeydown: (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    if (!working) form.requestSubmit();
  } });
  const send = h('button', { type: 'submit', class: 'send' });
  const form = h('form', { class: 'chat-form', onsubmit: (e) => {
    e.preventDefault();
    if (working) return working.abort();
    const question = field.value.trim();
    if (question) ask(question);
  } }, h('label', { class: 'sr', for: 'question' }, 'Din fråga'), field, send);
  panel.append(
    h('header', null, title, clear, h('button', { type: 'button', class: 'icon-button', 'aria-label': 'Stäng chatten', onclick: () => api.close() }, icon('close'))),
    log, form,
    h('p', { class: 'chat-foot' }, 'Svaren skrivs av en AI utifrån handböckerna, bilens faktablad och sprängskissen. Kontrollera på sidan som anges innan du skruvar.'));
  panel.addEventListener('keydown', (e) => e.key === 'Escape' && api.close());
  // Where the panel covers the page it must go away to show what a link leads to.
  log.addEventListener('click', (e) => phone.matches && e.target.closest('a[href^="#"]') && api.close());

  function fit() {
    field.style.height = 'auto';
    field.style.height = `${Math.min(140, field.scrollHeight + 2)}px`;
  }

  function dressSend() {
    fill(send, icon(working ? 'stop' : 'send'), h('span', { class: 'sr' }, working ? 'Avbryt' : 'Skicka'));
  }

  // ---- drawing ----

  const page = (n, text) => pageLink(car, n, null, text);

  function sources(places) {
    const links = places.map((p) => {
      if (p.kind === 'page') return pageLink(car, p.page, p.book);
      if (p.kind === 'web') return h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer' }, p.title);
      if (p.kind === 'part') return partLink(car, p);
      return h('a', { href: to(car.id, 'information') }, 'bilens sida');
    });
    return h('span', { class: 'cite' }, links.filter(Boolean).flatMap((link, i) => (i ? [', ', link] : [link])));
  }

  function answerOf(turn) {
    const { pieces, status, hits, parts = new Map(), error } = turn;
    // The same page after several sentences in a row is only shown after the last one.
    const last = (i) => {
      const next = pieces.slice(i + 1).findIndex((p) => p.places);
      if (next < 0) return true;
      const between = pieces.slice(i + 1, i + 1 + next).map((p) => p.text).join('');
      return between.includes('\n') || JSON.stringify(pieces[i].places) !== JSON.stringify(pieces[i + 1 + next].places);
    };
    let text = '';
    pieces.forEach((piece, i) => {
      if (piece.text) text += piece.text;
      else if (last(i)) text = text.replace(/\s*$/, (space) => markAt(i) + space);
    });
    const part = (id, words) => (parts.has(id) ? partLink(car, parts.get(id), words) : null);
    return [
      ...markdown(withoutHalfLink(text), { page, part, mark: (i) => sources(pieces[i].places) }),
      hits && h('p', null, hits.length || parts.size ? 'Chatten har ingen API-nyckel än, men det här hittar sökningen:' : 'Chatten har ingen API-nyckel än, och sökningen gav inget.'),
      hits && parts.size > 0 && h('p', null, 'På bilen: ', [...parts.values()].flatMap((p, i) => [i > 0 && ', ', partLink(car, p, p.name)])),
      hits?.length > 0 && h('ul', { class: 'chat-hits' }, hits.map((hit) => h('li', null, h('strong', null, hit.title), ' ', sources([hit.place]), h('p', null, highlighted(hit.snippet))))),
      status && h('p', { class: 'chat-status' }, status),
      error && h('p', { class: 'chat-error', role: 'alert' }, ERRORS[error] ?? ERRORS.failed),
    ].filter(Boolean);
  }

  function draw() {
    clear.hidden = !talk.length;
    dressSend();
    if (!talk.length) {
      const examples = car.questions ?? QUESTIONS;
      return fill(log,
        h('p', null, 'Fråga om allt som har med bilen att göra: hur något fungerar, var en del sitter, vad en lampa betyder, vilka vätskor och däck den ska ha.'),
        ready === false && h('p', { class: 'chat-note' }, 'Chatten har ingen API-nyckel än. Så länge söker den i handböckerna, bilens uppgifter och sprängskissen. Lägg nyckeln i filen ', h('code', null, '.env'), ' och starta om servern, stegen står i README.'),
        h('ul', { class: 'examples' }, examples.map((q) => h('li', null, h('button', { type: 'button', onclick: () => ask(q) }, q)))));
    }
    fill(log, talk.map((turn) => (turn.element ??= h('section', { class: 'turn' }, h('h3', null, turn.question), h('div', { class: 'answer' })))));
    log.scrollTop = log.scrollHeight;
  }

  /** Draws an answer, and follows it as it grows until its question is at the top of the panel. */
  function drawAnswer(turn) {
    if (turn.waiting) return;
    turn.waiting = requestAnimationFrame(() => {
      turn.waiting = null;
      const nearEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
      if (turn.element) fill(turn.element.querySelector('.answer'), answerOf(turn));
      if (nearEnd) log.scrollTop = turn.element.offsetTop - log.offsetTop - 18; // or as far as there is something to scroll
    });
  }

  // ---- asking ----

  function receive(turn, event) {
    if (event.parts) turn.parts = new Map(event.parts.map((p) => [p.id, p]));
    if (event.type === 'reading') turn.status = event.sections.length ? `Läser ${event.sections.map((s) => s.title).slice(0, 3).join(', ')}${event.sections.length > 3 ? ' med flera' : ''}` : 'Läser faktabladet';
    else if (event.type === 'text') {
      turn.status = null;
      const last = turn.pieces.at(-1);
      if (last?.text) last.text += event.text;
      else turn.pieces.push({ text: event.text });
    } else if (event.type === 'sources') turn.pieces.push({ places: event.places });
    else if (event.type === 'replace') {
      Object.assign(turn, { status: null, pieces: [{ text: event.text }], aside: true });
    } else if (event.type === 'search_only') Object.assign(turn, { status: null, hits: event.hits, aside: true });
    else if (event.type === 'error') Object.assign(turn, { status: null, error: event.code, aside: true });
    drawAnswer(turn);
  }

  async function ask(question) {
    if (working) return;
    const turn = { question, pieces: [], status: 'Letar i handböckerna' };
    // Turns without a real answer say nothing about the car and are left out.
    const before = talk.filter((t) => !t.aside).slice(-4).flatMap((t) => [{ role: 'user', content: t.question }, { role: 'assistant', content: t.pieces.map((p) => p.text ?? '').join('').slice(0, 6000) }]);
    talk.push(turn);
    field.value = '';
    fit();
    working = new AbortController();
    draw();
    drawAnswer(turn);
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ car: car.id, messages: [...before, { role: 'user', content: question }] }), signal: working.signal });
      if (!res.ok) receive(turn, { type: 'error', code: (await res.json().catch(() => ({}))).error });
      else {
        let rest = '';
        for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
          const lines = (rest + chunk).split('\n');
          rest = lines.pop();
          for (const line of lines) if (line) receive(turn, JSON.parse(line));
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') Object.assign(turn, { status: 'Avbrutet.', aside: !turn.pieces.length });
      else receive(turn, { type: 'error', code: turn.pieces.length ? 'failed' : 'no_server' });
    }
    working = null;
    dressSend();
    drawAnswer(turn);
  }

  const api = {
    isOpen: () => !panel.hidden,
    /** Shows the panel, with a question ready to send if one is given. */
    async open(question) {
      panel.hidden = false;
      on.toggled();
      if (question) field.value = question;
      field.focus();
      fit();
      if (ready === null) {
        ready = (await getJson('/api/chat').catch(() => null))?.ready ?? null;
        if (!talk.length) draw();
      }
    },
    close() {
      if (panel.hidden) return;
      panel.hidden = true;
      on.toggled();
    },
    show(next) {
      if (car?.id === next.id) return;
      working?.abort();
      car = next;
      if (!talks.has(car.id)) talks.set(car.id, []);
      talk = talks.get(car.id);
      title.textContent = `Fråga om ${car.plate.slice(0, 3)} ${car.plate.slice(3)}`;
      draw();
      talk.forEach(drawAnswer);
    },
  };
  return api;
}
