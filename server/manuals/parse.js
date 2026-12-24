// Splits a manual into its articles. The bookmarks in the PDF say what they are called and
// where they start, so search and chat can point to the right page.
import { getDocumentProxy } from 'unpdf';

export const PARSER_VERSION = 2; // raise when the result changes, so that saved indexes are rebuilt

const SKIP = /^(innehållsförteckning|alfabetiskt register|index)$/i;
const MARKERS = new Set(['||', '}}']); // "continued" arrows
const SPACED = /^([\p{Lu},-] ){4,}\p{Lu}$/u; // the name of a chapter on its first page: "K L I M A T"
// Some of the fonts in Volvo's books say that Ö is a Greek kappa.
export const clean = (s) => s.replace(/(?<!\p{Script=Greek})\u039a(?!\p{Script=Greek})/gu, 'Ö').replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').trim();
// Titles are compared without spaces, signs and footnote numbers.
const key = (s) => clean(s).replace(/(?<=[\p{L})*])\d{1,2}(?=\s|–|$)/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Some bookmarks have the text of a footnote glued to the title: "BilmodemEndast bilar med ... ." */
export const cleanTitle = (title) => clean(clean(title).replace(/(?<=[\p{L})])\p{Lu}\p{Ll}+ .*\.(?=\s*–|\s*$)/u, ' ').replace(/(?<=\S)–(?= )/g, ' –'));

/** Joins two lines and heals words that were divided at the end of the line. */
export function joinLines(a, b) {
  if (/\p{L}-$/u.test(a) && /^\p{Ll}/u.test(b) && !/^(och|eller|respektive|samt)\b/u.test(b)) return a.slice(0, -1) + b;
  return /\/$/.test(a) ? a + b : `${a} ${b}`;
}

async function readBookmarks(pdf) {
  const list = [];
  const walk = async (items, depth, chapter) => {
    for (const item of items) {
      const title = cleanTitle(item.title);
      const dest = typeof item.dest === 'string' ? await pdf.getDestination(item.dest) : item.dest;
      if (title && dest) list.push({ title, depth, chapter, pdfPage: (await pdf.getPageIndex(dest[0])) + 1 });
      await walk(item.items ?? [], depth + 1, depth === 0 ? title : chapter);
    }
  };
  await walk((await pdf.getOutline()) ?? [], 0, null);
  return list;
}

async function readLines(page) {
  const [, , width, height] = page.view;
  const { items } = await page.getTextContent();
  const lines = [];
  let line = null;
  let before = null;
  const end = () => {
    if (line) lines.push({ x: line.x, y: line.y, size: line.size, text: clean(line.text) });
    line = null;
  };
  for (const item of items) {
    const [x, y] = [item.transform[4], item.transform[5]];
    // A new font in another place is a new line, even where the file does not say so.
    if (line && item.str.trim() && before?.fontName !== item.fontName && (Math.abs(y - before.transform[5]) > 4 || x - before.transform[4] - before.width > 20)) end();
    line ??= { x, y, size: item.height, text: '' };
    line.size ||= item.height;
    line.text += !item.str.trim() && item.width > 14 ? ' | ' : item.str; // a wide gap is a new table cell
    if (item.str.trim()) before = item;
    if (item.hasEOL) end();
  }
  end();
  // Leaves out chapter names, page numbers and thumb tabs in the margins.
  const body = lines.filter((l) => l.text && !MARKERS.has(l.text) && !SPACED.test(l.text) && l.y < height * 0.93 && l.y > height * 0.045 && l.x < width * 0.955 && l.x > width * 0.03);
  // Contents and index pages are mostly dotted lines.
  return body.filter((l) => /\.{5}/.test(l.text)).length > body.length * 0.3 ? null : body;
}

/** The lists of related articles would only disturb the search. */
export const withoutRelated = (text) =>
  text
    .replace(/(^|\n)### Relaterad information(\n(?!### ).*)*/g, '')
    .split('\n')
    .filter((line) => !/^•? ?[^.]+ \(s\. \d+\)$/.test(line))
    .join('\n')
    .trim();

/** Lines to paragraphs. Table cells on the same row are kept together. */
export function toParagraphs(lines, isHeading = () => false) {
  const out = [];
  let last = null;
  for (const line of lines) {
    if (isHeading(line)) {
      out.push({ ...line, y0: line.y, heading: true });
      last = null;
      continue;
    }
    const p = out.at(-1);
    const gap = last ? last.y - line.y : Infinity;
    if (last && p.y0 - line.y < 2 && line.y - p.y0 < 2 && line.x > p.x + 20) p.text += ` | ${line.text}`;
    else if (last && gap > 0 && gap < line.size * 1.5 && !/^(•|–|\d+\.) /.test(line.text) && !p.text.includes(' | ')) p.text = joinLines(p.text, line.text);
    else out.push({ ...line, y0: line.y });
    last = line;
  }
  return out.map((p) => (p.heading ? `### ${p.text}` : p.text));
}

/** Finds which of the wanted titles starts at line i, also when it is divided over several lines. */
function titleAt(lines, i, wanted) {
  let text = '';
  for (let n = 1; n <= 5 && i + n <= lines.length; n++) {
    text = n === 1 ? lines[i].text : joinLines(text, lines[i + n - 1].text);
    const hit = wanted.find((w) => key(w.title) === key(text));
    if (hit) return { hit, n };
  }
  return null;
}

/** A manual without bookmarks: one article per page, named after its questions or first line. */
function articlesPerPage(pages) {
  return pages.flatMap(({ pdfPage, lines }) => {
    if (!lines?.length) return [];
    const xs = lines.map((l) => l.x).sort((a, b) => a - b);
    const oneColumn = xs[Math.floor(xs.length * 0.9)] - xs[Math.floor(xs.length * 0.1)] < 40;
    const sorted = oneColumn ? [...lines].sort((a, b) => b.y - a.y || a.x - b.x) : lines;
    const questions = sorted.filter((l) => /\?(\s*\d+)?$/.test(l.text) && l.text.length < 90).map((l) => l.text.replace(/^\d+\s*|\s*\d+$/g, ''));
    const title = questions.join(' · ') || sorted[0].text;
    return [{ title, chapter: null, pdfPage, parts: [{ pdfPage, text: toParagraphs(sorted).join('\n') }] }];
  });
}

export const countPages = async (bytes) => (await getDocumentProxy(new Uint8Array(bytes))).numPages;

/** @returns {Promise<{pages: number, articles: {title, chapter, page, text, marks}[]}>} */
export async function parseManual(bytes, { pageOffset = 0 } = {}) {
  const pdf = await getDocumentProxy(new Uint8Array(bytes));
  const marks = await readBookmarks(pdf);
  const depth = marks.some((m) => m.depth === 1) ? 1 : 0;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) pages.push({ pdfPage: n, lines: await readLines(await pdf.getPage(n)) });

  let articles = [];
  if (!marks.length) articles = articlesPerPage(pages);
  else {
    let current = null;
    for (const { pdfPage, lines } of pages) {
      if (!lines) {
        current = null;
        continue;
      }
      const starts = marks.filter((m) => m.depth === depth && m.pdfPage === pdfPage);
      const alone = marks.find((m, i) => m.depth < depth && m.pdfPage === pdfPage && !(marks[i + 1]?.depth > m.depth));
      const inside = marks.filter((m) => m.depth > depth && m.pdfPage === pdfPage);
      let block = [];
      const close = () => {
        const text = toParagraphs(block, (l) => l.heading).join('\n');
        if (current && text) current.parts.push({ pdfPage, text });
        block = [];
      };
      // A chapter without articles, like the index, is an article of its own.
      if (alone) articles.push((current = { title: alone.title, chapter: alone.title, pdfPage, parts: [] }));
      for (let i = 0; i < lines.length; i++) {
        const start = titleAt(lines, i, starts);
        if (start) {
          close();
          current = { title: start.hit.title, chapter: start.hit.chapter, pdfPage, parts: [] };
          articles.push(current);
          starts.splice(starts.indexOf(start.hit), 1);
          i += start.n - 1;
          continue;
        }
        const sub = titleAt(lines, i, inside);
        if (sub) {
          block.push({ ...lines[i], text: sub.hit.title, heading: true });
          i += sub.n - 1;
        } else block.push(lines[i]);
      }
      close();
      // A title that could not be found in the text still gets the page it points to.
      for (const missed of starts) articles.push({ title: missed.title, chapter: missed.chapter, pdfPage, parts: [], missed: true });
    }
  }

  return {
    pages: pdf.numPages,
    articles: articles.filter((a) => !SKIP.test(a.title) && !SKIP.test(a.chapter ?? '')).map(({ parts, pdfPage, ...a }) => {
      // marks: where in the text each page begins, as [position, printed page].
      let text = '';
      const where = [];
      for (const part of parts) {
        const body = withoutRelated(part.text);
        if (!body) continue;
        if (text) text += '\n';
        where.push([text.length, part.pdfPage - pageOffset]);
        text += body;
      }
      return { ...a, page: pdfPage - pageOffset, text, marks: where };
    }),
  };
}
