// Finds what must not become public: PDF files and texts from the manuals, photos, number plates, private
// facts about a car, and keys. The rules are in guard/rules.js and the exceptions in guard/approved.js.
// Usage: npm run guard             every commit on every branch, and the files as they are now
//        npm run guard -- --list   the files that would be public, with their sizes
// .githooks/pre-push runs it with --pre-push, and npm install switches that on with --install.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../server/cars.js';
import { commitOf, commitsOf, filesHere, filesIn, git, hasCommit, homeOf, lines, readObjects } from './guard/git.js';
import { readKnown } from './guard/known.js';
import { createRules } from './guard/rules.js';

const branches = (root) => lines(git(root, ['for-each-ref', '--format=%(objectname) %(refname)', 'refs/heads', 'refs/tags'])).map((line) => {
  const [id, name] = line.split(' ');
  return { id, names: [name] };
});
const textOf = ({ bytes }) => bytes.toString().replace(/^[\s\S]*?\n\n/, ''); // of a commit or tag, without the header

/**
 * Checks the names of some branches and tags, and every version of every file in the commits they lead to.
 * @param options root; for a push also refs, [{ id, names }], and not, the commits that are public already.
 *   Without refs it is all there is here: every branch, and the files as they are staged and on disk.
 * @returns {{ findings: { where, what, line, since }[], missing: string[], commits: number, files: number }}
 */
export function check({ root = ROOT, refs, not = [] } = {}) {
  const known = readKnown(homeOf(root));
  const rules = createRules(known);
  const findings = [];
  const add = (where, found, since) => findings.push(...found.map((f) => ({ where, ...f, since })));

  const tips = (refs ?? branches(root)).map(({ id, names }) => {
    for (const name of new Set(names)) add(rules.mask(name), rules.inText(name).map(({ what }) => ({ what: `namnet innehåller ${what}` })));
    const { commit, tags } = commitOf(root, id);
    for (const tag of tags) add(`${rules.mask(names[0])}, taggens text`, rules.inText(textOf(tag)));
    return commit;
  });
  const commits = commitsOf(root, tips, not);
  for (const [id, commit] of readObjects(root, commits)) add('commit-meddelandet', rules.inText(textOf(commit)), `commit ${id.slice(0, 7)}`);

  const seen = new Map(); // each version of a file once, from the commit where it came in
  const key = (file) => [file.path, file.mode, file.id].join('\0');
  for (const file of filesIn(root, commits)) if (!seen.has(key(file))) seen.set(key(file), file);
  const objects = readObjects(root, [...seen.values()].filter((f) => f.mode !== '160000').map((f) => f.id));
  for (const file of seen.values()) add(rules.mask(file.path), rules.inFile({ ...file, ...objects.get(file.id) }), `commit ${file.commit.slice(0, 7)}`);

  const here = refs ? [] : filesHere(root).filter((file) => !seen.has(key(file)));
  for (const file of here) add(rules.mask(file.path), rules.inFile(file), 'inte committat än');
  return { findings, missing: known.missing, commits: commits.length, files: seen.size + here.length };
}

/** @param input what git tells the hook: <local ref> <local id> <remote ref> <remote id>, a line for each ref */
export function checkPush(input, root = ROOT) {
  const updates = lines(input).map((line) => line.trim().split(' '));
  const isNone = (id) => /^0+$/.test(id); // a branch that is new there, or that is to be removed
  return check({
    root,
    refs: updates.filter(([, id]) => !isNone(id)).map(([local, id, remote]) => ({ id, names: [local, remote] })),
    not: updates.map(([, , , id]) => id).filter((id) => !isNone(id) && hasCommit(root, id)),
  });
}

/** One line for each kind of thing in a file, with the first place it was found in. */
export function describe(findings) {
  const kinds = Map.groupBy(findings, (f) => `${f.where}: ${f.what}`);
  return [...kinds].map(([kind, [{ line, since }, ...more]]) => {
    const place = [line && `rad ${line}`, since && `${since}${more.length ? ` och ${more.length} till` : ''}`].filter(Boolean);
    return `  ${kind}${place.length ? ` (${place.join(', ')})` : ''}`;
  });
}

function print({ findings, missing, commits, files }) {
  const count = (n, word, more) => `${n} ${n === 1 ? word : more}`;
  for (const text of missing) console.error(`Varning: ${text}`);
  if (!findings.length) return console.log(`Kontrollerade ${count(commits, 'commit', 'commits')} och ${count(files, 'filversion', 'filversioner')}. Inget privat eller skyddat hittades.`);
  console.error(`Stopp. Det här får inte bli publikt:\n\n${describe(findings).join('\n')}

Finns det i en commit räcker det inte att ta bort det i en ny: den gamla versionen följer med i historiken.
Är det den senaste commiten, rätta och kör git commit --amend. Annars måste commiten göras om.
En ny filtyp, bild eller stor fil läggs till i scripts/guard/approved.js, men bara om John har sagt ja.
Kringgå aldrig spärren med --no-verify.`);
  process.exitCode = 1;
}

function list(root = ROOT) {
  const commits = commitsOf(root, branches(root).map(({ id }) => commitOf(root, id).commit));
  const files = Map.groupBy(filesIn(root, commits).filter((f) => f.mode !== '160000'), (f) => f.path);
  const objects = readObjects(root, [...files.values()].flat().map((f) => f.id));
  const size = (n) => `${(n / 1000).toFixed(1).replace('.', ',')} kB`;
  for (const [file, versions] of [...files].sort(([a], [b]) => (a < b ? -1 : 1))) {
    console.log(`${size(objects.get(versions.at(-1).id).size).padStart(10)}  ${String(new Set(versions.map((f) => f.id)).size).padStart(3)}  ${file}`);
  }
  console.log(`\nKolumnerna är storlek nu, antal versioner i historiken och fil.\n${files.size} filer och ${objects.size} versioner i ${commits.length} commits, tillsammans ${size([...objects.values()].reduce((sum, o) => sum + o.size, 0))}.`);
}

const HOOK = `#!/bin/sh
# Written by npm install (scripts/guard.js) and runs the check in the version that is checked out.
if [ -f .githooks/pre-push ]; then exec sh .githooks/pre-push; fi
echo "Pushen stoppades: den utcheckade versionen har ingen .githooks/pre-push. Byt till en branch som har den." >&2
exit 1
`;

/** Where git looks for the hook, or null if this is no repo or its hooks are kept somewhere else. */
function hookFile(root) {
  try {
    const ask = (...args) => git(root, ['rev-parse', ...args]).toString().trim();
    const file = path.resolve(root, ask('--git-path', 'hooks/pre-push'));
    return !ask('--show-prefix') && path.relative(file, path.resolve(root, ask('--git-common-dir'), 'hooks/pre-push')) === '' ? file : null;
  } catch {
    return null;
  }
}

/** Git only runs hooks from its own folder. The file there leads to .githooks/, and stops the push if that is missing. */
function install(root = ROOT) {
  const file = hookFile(root);
  if (!file) return console.log('Spärren före push slogs inte på: mappen är inget eget git-repo, eller så ligger dess hookar någon annanstans.');
  if (existsSync(file) && !readFileSync(file, 'utf8').includes('scripts/guard.js')) return console.log(`Spärren före push slogs inte på: ${file} finns redan. Låt den också köra .githooks/pre-push.`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, HOOK, { mode: 0o755 });
  console.log('Spärren före push är på.');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const wants = (flag) => process.argv.includes(flag);
    if (wants('--install')) install();
    else if (wants('--list')) list();
    else if (wants('--pre-push')) print(checkPush(readFileSync(0)));
    else {
      const file = hookFile(ROOT);
      if (!file || !existsSync(file) || readFileSync(file, 'utf8') !== HOOK) console.error('Varning: spärren före push är inte på. Kör npm install.');
      print(check());
    }
  } catch (err) {
    console.error(`Stopp. Kontrollen gick inte att göra: ${err.message}`);
    process.exitCode = 1;
  }
}
