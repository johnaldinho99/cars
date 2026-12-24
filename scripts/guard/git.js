// Reads the files and their contents out of git.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';

const TOO_LARGE = 50_000_000; // such a file is stopped for its size and never read

/** Runs git in a folder. Replaced objects are ignored: a push sends the real ones. */
export function git(root, args, input) {
  return execFileSync('git', args, { cwd: root, input, maxBuffer: Infinity, stdio: 'pipe', env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1' } });
}
export const lines = (bytes, end = '\n') => bytes.toString('utf8').split(end).filter(Boolean);

/** The folder with the private files. A second worktree has none of its own. */
export function homeOf(root) {
  const dir = path.resolve(root, git(root, ['rev-parse', '--git-common-dir']).toString().trim());
  return path.basename(dir) === '.git' ? path.dirname(dir) : root;
}

/** @returns {Map} id to { type, size, bytes } */
export function readObjects(root, ids) {
  const list = [...new Set(ids)];
  const objects = new Map();
  if (!list.length) return objects;
  for (const line of lines(git(root, ['cat-file', '--batch-check'], `${list.join('\n')}\n`))) {
    const [id, type, size] = line.split(' ');
    if (type === 'missing') throw new Error(`Objektet ${id.slice(0, 7)} saknas i repot, så allt kan inte kontrolleras.`);
    objects.set(id, { type, size: Number(size) });
  }
  const small = list.filter((id) => objects.get(id).size <= TOO_LARGE);
  const all = git(root, ['cat-file', '--batch'], `${small.join('\n')}\n`);
  let at = 0;
  for (const id of small) {
    const start = all.indexOf(10, at) + 1; // each one comes after a line that says what it is
    objects.get(id).bytes = all.subarray(start, start + objects.get(id).size);
    at = start + objects.get(id).size + 1;
  }
  return objects;
}

/** The files that git has, as they are staged and as they are on disk, and the ones that `git add .` would take in. */
export function filesHere(root) {
  const staged = lines(git(root, ['ls-files', '-s', '-z']), '\0').map((line) => {
    const [, mode, id, file] = /^(\d+) (\w+) \d\t(.*)$/s.exec(line);
    return { path: file, mode, id };
  });
  const objects = readObjects(root, staged.filter((f) => f.mode !== '160000').map((f) => f.id));
  const files = staged.map((f) => ({ ...f, ...objects.get(f.id) }));
  const known = new Map(staged.map((f) => [f.path, f.id]));
  for (const file of new Set(lines(git(root, ['ls-files', '-co', '--exclude-standard', '-z']), '\0'))) {
    const info = lstatSync(path.join(root, file), { throwIfNoEntry: false });
    if (!info) continue; // removed but not committed yet
    if (!info.isFile()) {
      if (!known.has(file)) files.push({ path: file, mode: info.isSymbolicLink() ? '120000' : '160000' });
      continue;
    }
    const bytes = info.size <= TOO_LARGE ? readFileSync(path.join(root, file)) : undefined;
    const id = bytes && createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
    if (id !== known.get(file)) files.push({ path: file, mode: '100644', id, size: info.size, bytes });
  }
  return files;
}
