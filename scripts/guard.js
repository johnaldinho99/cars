// Finds what must not become public: PDF files and texts from the manuals, photos, number plates, private
// facts about a car, and keys. The rules are in guard/rules.js and the exceptions in guard/approved.js.
// Usage: npm run guard
import { pathToFileURL } from 'node:url';
import { ROOT } from '../server/cars.js';
import { filesHere, homeOf } from './guard/git.js';
import { readKnown } from './guard/known.js';
import { createRules } from './guard/rules.js';

/** @returns {{ findings: { path, what, line }[], missing: string[], files: number }} */
export function check(root = ROOT) {
  const known = readKnown(homeOf(root));
  const rules = createRules(known);
  const files = filesHere(root);
  const findings = files.flatMap((file) => rules.inFile(file).map((found) => ({ path: rules.mask(file.path), ...found })));
  return { findings, missing: known.missing, files: files.length };
}

function print({ findings, missing, files }) {
  for (const text of missing) console.error(`Varning: ${text}`);
  if (!findings.length) return console.log(`Kontrollerade ${files} filer. Inget privat eller skyddat hittades.`);
  console.error('Det här får inte bli publikt:\n');
  for (const { path, what, line } of findings) console.error(`  ${path}${line ? `, rad ${line}` : ''}: ${what}`);
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    print(check());
  } catch (err) {
    console.error(`Kontrollen gick inte att göra: ${err.message}`);
    process.exitCode = 1;
  }
}
