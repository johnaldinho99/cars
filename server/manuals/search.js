// Full-text search in the manuals (BM25), made for Swedish: words are compared without their
// endings, and a search for "tryck" also finds compounds like "däcktrycket".
const STOP = new Set(
  ('och att det som en ett är på i av för med jag min mitt mina kan hur vad var när vilken vilket vilka ska skall om den de till från eller ' +
    'man har du din ditt dina inte finns bilen bil bilens så här där något någon nån få får gör göra mig sig vill behöver måste ' +
    'ha hade vara blir bli bör kunna skulle ju bara mycket många ofta').split(' '),
);
const ENDINGS = ['ningarna', 'ningar', 'ningen', 'arnas', 'ernas', 'arna', 'erna', 'orna', 'ande', 'ning', 'ade', 'are', 'ens', 'ets', 'an', 'ar', 'er', 'or', 'en', 'et', 'na', 'as', 'a', 'e', 's', 't', 'n'];
const FIELD = { title: 4, heading: 2, body: 1 };

export const words = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

export function stem(word) {
  const ending = ENDINGS.find((e) => word.endsWith(e) && word.length - e.length >= 3);
  return ending ? word.slice(0, -ending.length) : word;
}

/** How well a word in the text answers a word in the question, 0 to 1. */
function likeness(word, wanted) {
  const s = stem(word);
  if (s === wanted) return 1;
  if (wanted.length < 3) return 0;
  if (word.startsWith(wanted) || s.endsWith(wanted)) return 0.6;
  return wanted.length >= 4 && word.includes(wanted) ? 0.35 : 0;
}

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

  return function search(question, limit = 10) {
    const stems = [...new Set(words(question).filter((w) => !STOP.has(w) && w.length > 1).map(stem))];
    const score = new Float64Array(articles.length);
    const hits = new Uint8Array(articles.length);
    for (const wanted of stems) {
      const tf = new Map();
      for (const [word, list] of postings) {
        const like = likeness(word, wanted);
        if (!like) continue;
        for (let i = 0; i < list.length; i += 2) tf.set(list[i], (tf.get(list[i]) ?? 0) + like * list[i + 1]);
      }
      const idf = Math.log(1 + (articles.length - tf.size + 0.5) / (tf.size + 0.5));
      for (const [n, f] of tf) {
        score[n] += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * length[n]) / average));
        hits[n] += 1;
      }
    }
    // Articles that answer all words, and say so in the title, come first.
    const inTitle = (n) => stems.filter((s) => words(articles[n].title).some((w) => likeness(w, s) >= 0.6)).length / stems.length;
    return [...score.keys()]
      .filter((n) => score[n] > 0)
      .map((n) => ({ article: articles[n], score: score[n] * (0.4 + (0.6 * hits[n]) / stems.length) * (1 + 0.5 * inTitle(n)) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  };
}

/** A short piece of the text around the best hit, as [text, isHit] pairs. */
export function snippet(text, question, size = 180) {
  const stems = words(question).filter((w) => !STOP.has(w) && w.length > 1).map(stem);
  const flat = text.replace(/^### .*$/gm, ' ').replace(/ \| /g, ' ').replace(/\s+/g, ' ').trim();
  const found = [...flat.matchAll(/[\p{L}\p{N}]+/gu)].filter((m) => stems.some((s) => likeness(m[0].toLowerCase(), s) > 0));
  let best = 0;
  let most = 0;
  for (const m of found) {
    const near = found.filter((o) => o.index >= m.index && o.index < m.index + size).length;
    if (near > most) [most, best] = [near, m.index];
  }
  let from = Math.max(0, best - 40);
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
