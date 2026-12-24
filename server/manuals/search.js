// Full-text search in the manuals (BM25), made for Swedish: words are compared without their
// endings, a search for "tryck" also finds compounds like "däcktrycket", and for a compound that
// the text does not use, like "nyckelbatteri", it finds articles with both "nyckel" and "batteri".
const STOP = new Set(
  ('och att det som en ett är på i av för med jag min mitt mina kan hur vad var när vilken vilket vilka ska skall om den de till från eller ' +
    'man har du din ditt dina inte finns bilen bil bilens så här där något någon nån få får gör göra mig sig vill behöver måste ' +
    'ha hade vara blir bli bör kunna skulle ju bara mycket många ofta dags del delen delar delarna sitter ligger hittar heter').split(' '),
);
const ENDINGS = ['ningarna', 'ningar', 'ningen', 'arnas', 'ernas', 'arens', 'arna', 'erna', 'orna', 'aren', 'ande', 'ning', 'ade', 'are', 'ern', 'ens', 'ets', 'an', 'ar', 'er', 'or', 'en', 'et', 'na', 'as', 'a', 'e', 's', 't', 'n'];
// In motor, sensor, generator and reflektor the last letters are not an ending, as they are in lampor.
const WHOLE = /(ot|ns|at|kt|ess)or$/;
// Words for the same thing. The manual may use another one than the question does.
const SAME = [
  'handbroms parkeringsbroms', 'reservdäck reservhjul nödhjul', 'bagagerum bagageutrymme lastutrymme', 'bagagelucka baklucka',
  'hjulbult hjulskruv hjulmutter hjulmuttrar', 'kylarvätska kylvätska glykol', 'vindrutevätska spolarvätska', 'oljesticka mätsticka oljemätsticka',
  'bilbarnstol barnstol barnskydd', 'nackstöd nackskydd huvudstöd', 'airbag krockkudde', 'stolsvärme sätesvärme', 'motorvärmare kupévärmare',
  'backkamera parkeringskamera parkeringshjälpkamera', 'backsensor parkeringssensor parkeringshjälp', 'takräcke lasthållare', 'elhiss fönsterhiss',
  'innerbelysning kupébelysning interiörbelysning', 'framlykta framlampa strålkastare', 'baklykta baklampa bakljus', 'tuta signalhorn', 'kofångare stötfångare',
  'bensinmätare tankmätare bränslemätare', 'varvräknare varvtalsmätare', 'däcktrycksvarnare däcktrycksövervakning', 'pollenfilter kupéfilter',
  'sotfilter partikelfilter', 'immobilizer startspärr', 'bromskloss bromsbelägg', 'vindrutetorkare torkararm torkarblad', 'däcklagning punkteringssats däcktätning',
  'bältessträckare bältesförsträckare',
].map((group) => group.split(' ').map(stem));
const FIELD = { title: 4, heading: 2, body: 1 };
// How much of the question a hit must cover, where rare words count the most. Otherwise a question
// about changing the timing belt finds everything that can be changed, except the belt.
const COVER = 0.35;

export const words = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The word without its ending, so that filter and filtret, or kamrem and kamremmen, are the same. */
export function stem(word) {
  if (WHOLE.test(word)) return word;
  const plain = word.replace(/([^aeiouyåäö])ret$/, '$1er');
  const ending = ENDINGS.find((e) => plain.endsWith(e) && plain.length - e.length >= 3);
  return (ending ? plain.slice(0, -ending.length) : plain).replace(/(.{4}m)m$/, '$1');
}

/** How well a word in the text answers a word in the question, 0 to 1. */
function likeness(word, wanted) {
  const s = stem(word);
  if (s === wanted) return 1;
  if (wanted.length < 3) return 0;
  if (word.startsWith(wanted) || s.endsWith(wanted)) return 0.6;
  return wanted.length >= 4 && word.includes(wanted) ? 0.35 : 0;
}

const best = (word, stems) => Math.max(...stems.map((s) => likeness(word, s)));

export function createSearch(articles) {
  const postings = new Map(); // word -> [article, weight, article, weight, ...]
  const length = new Float64Array(articles.length);
  articles.forEach((a, n) => {
    const count = new Map();
    const add = (text, weight) => {
      for (const w of words(text)) {
        count.set(w, (count.get(w) ?? 0) + weight);
        length[n] += 1;
      }
    };
    add(a.title, FIELD.title);
    for (const line of a.text.split('\n')) add(line, line.startsWith('### ') ? FIELD.heading : FIELD.body);
    for (const [w, c] of count) {
      if (!postings.has(w)) postings.set(w, []);
      postings.get(w).push(n, c);
    }
  });
  const average = length.reduce((s, v) => s + v, 0) / Math.max(1, articles.length);
  const known = new Set([...postings.keys()].map(stem));

  /**
   * What to look for: a list of parts that an article must have, each with the words that will do.
   * That is one part, or two for a compound that the text does not use but has both halves of.
   */
  function divide(word) {
    const whole = stem(word);
    const group = SAME.find((g) => g.some((s) => whole.startsWith(s)));
    if (group) return [[...new Set([whole, ...group])]];
    if (known.has(whole) || [...postings.keys()].some((w) => likeness(w, whole))) return [[whole]];
    for (let i = 4; i <= word.length - 4; i++) {
      const halves = [stem(word.slice(0, i)), stem(word.slice(i))];
      if (halves.every((h) => known.has(h))) return halves.map((h) => [h]);
    }
    return [[whole]];
  }

  /** Which articles have one of the words: article -> [how much, how well the best word fits]. */
  function find(stems) {
    const found = new Map();
    for (const [word, list] of postings) {
      const like = best(word, stems);
      if (!like) continue;
      for (let i = 0; i < list.length; i += 2) {
        const [much, most] = found.get(list[i]) ?? [0, 0];
        found.set(list[i], [much + like * list[i + 1], Math.max(most, like)]);
      }
    }
    return found;
  }

  /** The articles that have both, valued by the weaker one. */
  const both = (a, b) => new Map([...a].filter(([n]) => b.has(n)).map(([n, v]) => [n, v.map((x, i) => Math.min(x, b.get(n)[i]))]));

  /** @returns {{article, score: number, stems: string[]}[]} best first, stems is what was looked for */
  return function search(question, limit = 10) {
    const asked = words(question).filter((w) => !STOP.has(w) && w.length > 1).map(divide);
    const terms = [...new Map(asked.map((t) => [JSON.stringify(t), t])).values()];
    const parts = terms.flat();
    const score = new Float64Array(articles.length);
    const hits = new Uint8Array(articles.length);
    const covered = new Float64Array(articles.length);
    let all = 0;
    for (const term of terms) {
      const found = term.map(find).reduce(both);
      const idf = Math.log(1 + (articles.length - found.size + 0.5) / (found.size + 0.5));
      all += idf;
      for (const [n, [much, most]] of found) {
        score[n] += (idf * much * 2.2) / (much + 1.2 * (0.25 + (0.75 * length[n]) / average));
        hits[n] += 1;
        covered[n] += idf * Math.sqrt(most);
      }
    }
    // Articles that answer all words, and say so in the title, come first.
    const inTitle = (n) => parts.filter((stems) => words(articles[n].title).some((w) => best(w, stems) >= 0.6)).length / parts.length;
    return [...score.keys()]
      .filter((n) => score[n] > 0 && covered[n] >= COVER * all)
      .map((n) => ({ article: articles[n], stems: parts.flat(), score: score[n] * (0.4 + (0.6 * hits[n]) / terms.length) * (1 + 0.5 * inTitle(n)) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  };
}

/** A short piece of the text around the best hit, as [text, isHit] pairs. */
export function snippet(text, stems, size = 180) {
  const flat = text.replace(/^### .*$/gm, ' ').replace(/ \| /g, ' ').replace(/\s+/g, ' ').trim();
  const found = [...flat.matchAll(/[\p{L}\p{N}]+/gu)].filter((m) => best(m[0].toLowerCase(), stems) > 0);
  let start = 0;
  let most = 0;
  for (const m of found) {
    const near = found.filter((o) => o.index >= m.index && o.index < m.index + size).length;
    if (near > most) [most, start] = [near, m.index];
  }
  let from = Math.max(0, start - 40);
  if (from) from = flat.indexOf(' ', from) + 1;
  let to = Math.min(flat.length, from + size);
  if (to < flat.length) to = flat.lastIndexOf(' ', to);
  const out = [];
  let at = from;
  for (const m of found.filter((f) => f.index >= from && f.index + f[0].length <= to)) {
    if (m.index > at) out.push([flat.slice(at, m.index), false]);
    out.push([m[0], true]);
    at = m.index + m[0].length;
  }
  if (at < to) out.push([flat.slice(at, to), false]);
  if (from > 0) out.unshift(['… ', false]);
  if (to < flat.length) out.push([' …', false]);
  return out;
}
