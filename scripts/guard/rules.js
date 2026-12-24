// The rules for what may be public. npm test, npm run guard and the check before a push share them.
// A finding says what kind of thing it is and on which line, never what it says, so that a key does
// not end up on the screen or in a log.
import { FILES, LICENCES, NAMES, NOT_PLATES, TYPES } from './approved.js';

const MAX_SIZE = 1_000_000;
// Words in a row that are the same as in a manual, or as in somebody's private notes.
const FROM_MANUAL = 20;
const FROM_NOTES = 8;

const PDF = /(?<!['"`])%PDF-\d/; // a quote before it means code that reads or makes PDF files
const IMAGE = /^(\x89PNG|\xff\xd8\xff|GIF8|BM.{4}\0{4}|II\*\0|MM\0\*|RIFF.{4}WEBP|.{4}ftyp|8BPS|\0\0\x01\0|\s*<(svg|\?xml)\b)/is;
const IMAGE_NAME = /\.(jpe?g|png|webp|hei[cf]|avif|gif|bmp|tiff?|svg|ico|psd|raw|dng)$/i;

// Swedish plates never have I, Q, V, Å, Ä or Ö.
export const PLATE = /(?<![\w-])[A-HJ-PR-UW-Z]{3}[ \u00a0-]?\d{2}[\dA-HJ-PR-UW-Z](?![\w-])/g;
export const VIN = /(?<![a-z\d])(?=\d*[a-z])[a-hj-npr-z\d]{13}\d{4}(?![a-z\d])/gi;

/** What it is, and how it looks in a text. One letter is in brackets where a rule would find itself. */
const PATTERNS = [
  ['en nyckel eller ett lösenord', new RegExp([
    /\bsk-[\w-]{20,}/, // Anthropic and OpenAI
    /\b(gh[oprsu]|github_pat|glpat|npm|pypi|hf|[rs]k_live|[rs]k_test)[_-]\w{16,}/,
    /\b(AKIA|ASIA)[A-Z\d]{16}\b/, // AWS
    /\bAIza[\w-]{30,}/, // Google
    /\bxox[a-z]-[\w-]{10,}/, // Slack
    /\beyJ[\w-]{10,}\.eyJ[\w-]{10,}/, // JSON Web Token
    /-----BEGIN [A-Z ]*PRIVATE KEY/,
    /\b[a-zA-Z][\w+.-]*:\/\/[^\s/:@'"`]+:[^\s/@'"`]+@/, // a password in an address
    /^\s*(export\s+|\$env:)?[A-Z\d_]*(KEY|TOKEN|SECRET|PASSW(OR)?D|PWD)[A-Z\d_]*\s*=\s*["']?[^\s"'#]{8,}/,
  ].map((re) => re.source).join('|'), 'm')],
  ['en nyckel eller ett lösenord', /(api[_-]?key|token|secret)["'`]?\s*[:=]\s*["'`][^\s"'`]{8,}["'`]|\b(lösenord|passw(or)?d|pwd)["'`]?\s*[:=]\s*["'`]?[^\s"'`]{6,}/i],
  ['något som ser ut som ett chassinummer', VIN],
  ['något som ser ut som ett personnummer', /(?<![\w-])(19|20)?\d\d(0[1-9]|1[0-2])([0-2]\d|3[01])[-+]\d{4}(?![\w-])/],
  ['en länk till en viss bil', /(biluppgifter\.se\/fordon|license-plate(\/\w+)?)\/(?!\w\/|abc.?12[3d])[\w%-]/i],
  ['ett sökindex ur en handbok', /^\s*\{\s*"version"\s*:[^{[]*"print"\s*:|"articles"\s*:\s*\[\s*\{/],
  ['en fil gömd i texten', /JVBER[i]0|iVBORw0KG[g]|\/9j\/[4]|Ukl[G]R|R0lG[O]D|;base6[4],|git-lfs\.github\.com\/spec|[A-Za-z\d+/]{1000,}/],
];
/** What belongs to one car and not to the model. */
const ONE_CAR = [
  ['ett annat registreringsnummer än ABC123', /"plate"\s*:\s*"(?!ABC123")/],
  ['mätarställningar', /"odometer"\s*:/],
  ['en uppgift om en viss bil', /"label"\s*:\s*"[^"]*(besiktning|ägare|ägarbyte|registrerad|mätarställning|miltal|chassi|försäkring|servad|köpt)/i],
];

/** Eight words at a time, moving one word forward: the words, and where in the text they start. */
function* windows(text) {
  const last = [];
  for (const { 0: word, index } of text.matchAll(/[\p{L}\p{N}]+/gu)) {
    last.push({ word: word.toLowerCase(), index });
    if (last.length > 8) last.shift();
    if (last.length === 8) yield [last.map((w) => w.word).join(' '), last[0].index];
  }
}

/** Finds where a text has `limit` words in a row, eight or more, in common with the others. */
function copiedFrom(texts, limit) {
  const known = new Set();
  for (const text of texts) for (const [words] of windows(text)) known.add(words);
  return (text) => {
    if (!known.size) return -1;
    let [same, start] = [0, -1];
    for (const [words, index] of windows(text)) {
      same = known.has(words) ? same + 1 : 0;
      if (same === 1) start = index;
      if (same === limit - 7) return start;
    }
    return -1;
  };
}

const escape = (s) => s.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&');
const oneOf = (list, flags = '') => new RegExp(list.join('|') || '(?!)', flags);
// What may stand between the characters of a number: spaces and signs, also as they are written in links and code.
const GAP = String.raw`(?:<[^<>]*>|%[\da-f]{2}|&#?\w+;|\\u[\da-f]{4}|\\[nrt]|[^\p{L}\p{N}])`;
const THOUSANDS = String.raw`(?:[\s.,_]|\\u00a0|&nbsp;|%20)?`;
/** A number plate or VIN in any spelling. */
const anySpelling = (s) => s.replace(/[^\p{L}\p{N}]/gu, '').replace(/(?<=\p{L})(?=\p{N})|(?<=\p{N})(?=\p{L})/gu, ' ')
  .split(' ').map((part) => [...part].join(`${GAP}{0,2}`)).join(`${GAP}{0,12}`);

function decode(bytes) {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return /[\0-\x08\x0e-\x1f]/.test(text) ? null : text;
  } catch {
    return null;
  }
}

/** @param known what is private on this computer, see known.js */
export function createRules(known) {
  const search = (re) => (text) => text.search(re);
  const general = [
    ...PATTERNS.map(([what, re]) => [what, search(re)]),
    ['en nyckel eller ett lösenord', (text) => Math.max(-1, ...known.secrets.map((s) => text.indexOf(s)))],
    ['ett registreringsnummer eller chassinummer från private/', search(oneOf(known.ids.map(anySpelling), 'iu'))],
    ['något som ser ut som ett registreringsnummer', (text) => [...text.matchAll(PLATE)].find(([s]) => !NOT_PLATES.test(s))?.index ?? -1],
    ['en mätarställning från private/', search(oneOf(known.readings.map((n) => `(?<![\\d.])${String(n).replace(/\B(?=(\d{3})+$)/g, () => THOUSANDS)}(?!\\d)`)))],
    ['ett datum från private/', search(oneOf(known.dates.map((d) => `(?<!\\d|"fetched": ")${d.replaceAll('-', '[-/. ]?')}(?!\\d)`)))],
    ['text från private/', search(oneOf(known.values.map((s) => escape(s).replace(/\s+/g, '\\s+')), 'i'))],
    ['text från private/', copiedFrom(known.notes, FROM_NOTES)],
  ];
  const manual = ['ett långt stycke ur en handbok', copiedFrom(known.manuals, FROM_MANUAL)];
  const oneCar = ONE_CAR.map(([what, re]) => [what, search(re)]);

  function inText(text, file) {
    const rules = [...general, ...(LICENCES.includes(file) ? [] : [manual]), ...(/^(?!_template\/)[^/]+\/car\.json$/.test(file) ? oneCar : [])];
    const found = new Map();
    for (const [what, find] of rules) {
      const at = find(text);
      if (at >= 0 && !found.has(what)) found.set(what, text.slice(0, at).split('\n').length);
    }
    return [...found].map(([what, line]) => ({ what, line }));
  }

  function inPath(file) {
    const parts = file.toLowerCase().split('/');
    const found = inText(file).map(({ what }) => ({ what: `namnet innehåller ${what}` }));
    if (parts.includes('private')) found.push({ what: 'ligger i private/' });
    if (parts.includes('.cache')) found.push({ what: 'ligger i .cache/' });
    if (parts.some((p) => /^\.env(\.|$)/.test(p) && p !== '.env.example')) found.push({ what: 'en .env-fil' });
    return found;
  }

  /** @param file { path, id, mode, size, bytes }, where bytes is missing if it is too large to read */
  function inFile({ path: file, id, mode, size, bytes }) {
    const found = inPath(file);
    if (mode === '120000') return [...found, { what: 'en länk till en annan fil' }];
    if (mode === '160000') return [...found, { what: 'ett annat repo' }];
    const raw = bytes?.toString('latin1') ?? '';
    if (/\.pdf$/i.test(file) || PDF.test(raw)) return [...found, { what: 'en PDF' }];
    if (FILES[file]?.includes(id)) return found;
    const allowed = found.length || NAMES.includes(file) || TYPES.some((type) => file.endsWith(type)); // one reason is enough
    if (size > MAX_SIZE) found.push({ what: 'större än 1 MB' });
    if (!bytes) return found;
    if (IMAGE_NAME.test(file) || IMAGE.test(raw)) found.push({ what: 'en bild som inte är godkänd' });
    else if (!allowed) found.push({ what: 'en filtyp som inte är godkänd' });
    const text = decode(bytes);
    if (text !== null) found.push(...inText(text, file));
    else if (!found.length) found.push({ what: 'inte läsbar text, så innehållet kan inte kontrolleras' });
    return found;
  }

  /** A name that can be shown: parts of it that must not be public are left out. */
  const mask = (name) => name.split('/').map((part) => (inText(part).length ? '***' : part)).join('/');

  return { inText, inFile, mask };
}
