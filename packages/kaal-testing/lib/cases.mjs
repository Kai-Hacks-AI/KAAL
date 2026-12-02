// The Case catalog: which Case files a tree holds, and what each declares. Pure over a tree read as text: no file is imported or run,
// and nothing about where a Case lives, which Change it belongs to or what its path says is assumed (testing/F158).
// The tree is listed and read through Hosting alone (list with skip and links, then readFile): Hosting owns the filesystem walk and
// Testing owns what a Case file means. No host module is read here.
import { list, readFile } from '@kaihacksai/kaal-hosting';
import { join } from 'node:path';

const CASE_FILE = /(^|\/)T(\d+)\.(red|test)\.mjs$/;
const SKIPPED = new Set(['node_modules', '.git']);
const ID = /^export const id = (['"])([^'"]+)\1/gm;
const TESTS = /^export const tests = \[([^\]]*)\]/m;


const sha = async (x) => Buffer.from(await crypto.subtle.digest('SHA-256', Buffer.from(x))).toString('hex');
const WORD = /[A-Za-z0-9_$]/;
/** assertion calls of a source text, normalized (prototype) */
export function assertionCalls(src) {
  const out = []; let i = 0; const n = src.length;
  const skipString = (q, at = i) => { let j = at + 1; while (j < n && src[j] !== q) j += src[j] === '\\' ? 2 : 1; return j + 1; };
  let prev = '';
  const regexOk = () => prev === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(prev) || prev === 'return';
  const callEnd = (start) => { // start at '(' ; returns index after matching ')'
    let depth = 0, j = start;
    while (j < n) {
      const c = src[j];
      if (c === '(') depth++; else if (c === ')') { depth--; if (depth === 0) return j + 1; }
      else if (c === '"' || c === "'") { j = skipString(c, j); continue; }
      else if (c === '`') { j = skipTemplate(j); continue; }
      else if (c === '/' && src[j + 1] === '/') { while (j < n && src[j] !== '\n') j++; continue; }
      else if (c === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j + 2) + 2; continue; }
      j++;
    }
    return n;
  };
  const skipTemplate = (start) => { let j = start + 1; while (j < n && src[j] !== '`') { if (src[j] === '\\') j += 2; else if (src[j] === '$' && src[j + 1] === '{') { let d = 1; j += 2; while (j < n && d) { if (src[j] === '{') d++; else if (src[j] === '}') d--; j++; } } else j++; } return j + 1; };
  const normalize = (t) => { let o = ''; let j = 0; while (j < t.length) { const c = t[j];
    if (c === '"' || c === "'") { let k = j + 1; while (k < t.length && t[k] !== c) k += t[k] === '\\' ? 2 : 1; o += t.slice(j, k + 1); j = k + 1; }
    else if (c === '`') { let k = j + 1; while (k < t.length && t[k] !== '`') k += t[k] === '\\' ? 2 : 1; o += t.slice(j, k + 1); j = k + 1; }
    else if (c === '/' && t[j + 1] === '/') { while (j < t.length && t[j] !== '\n') j++; }
    else if (c === '/' && t[j + 1] === '*') { j = t.indexOf('*/', j + 2) + 2; }
    else if (/\s/.test(c)) { let k = j; while (k < t.length && /\s/.test(t[k])) k++; if (WORD.test(o[o.length - 1] ?? '') && WORD.test(t[k] ?? '')) o += ' '; j = k; }
    else { o += c; j++; } } return o; };
  const code = (from, to) => { // scan [from,to) for assert calls, recursing into ${}
    i = from;
    while (i < to) {
      const c = src[i];
      if (c === '/' && src[i + 1] === '/') { while (i < to && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
      if (c === '"' || c === "'") { i = skipString(c); prev = 'x'; continue; }
      if (c === '`') { // template: scan ${} parts as code
        let j = i + 1;
        while (j < to && src[j] !== '`') {
          if (src[j] === '\\') { j += 2; continue; }
          if (src[j] === '$' && src[j + 1] === '{') { let d = 1, k = j + 2; while (k < to && d) { if (src[k] === '{') d++; else if (src[k] === '}') d--; k++; } const saved = i; code(j + 2, k - 1); i = saved; j = k; continue; }
          j++;
        }
        i = j + 1; prev = 'x'; continue;
      }
      if (c === '/' && regexOk()) { let j = i + 1, cls = false; while (j < to && (src[j] !== '/' || cls)) { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; j++; } i = j + 1; while (WORD.test(src[i] ?? '')) i++; prev = 'x'; continue; }
      if (WORD.test(c) && !WORD.test(src[i - 1] ?? '') && src[i - 1] !== '.') {
        let j = i; while (WORD.test(src[j] ?? '')) j++;
        if (src.slice(i, j) === 'assert') {
          let k = j; while (src[k] === '.' && WORD.test(src[k + 1] ?? '')) { k++; while (WORD.test(src[k] ?? '')) k++; }
          if (src[k] === '(') { const end = callEnd(k); out.push(normalize(src.slice(i, end))); i = end; prev = ')'; continue; }
        }
        prev = 'x'; i = j; continue;
      }
      if (!/\s/.test(c)) prev = c;
      i++;
    }
  };
  code(0, n);
  return out;
}
/**
 * The assertion scanners Testing has. A count is bounded by the scanner that made it: it says nothing about assertions the scanner does not recognise.
 * A language with no scanner here has no assertions fingerprint and no count.
 */
export const SCANNERS = [
  {
    id: 'javascript-node-assert@1', language: 'javascript', extensions: ['.mjs'],
    recognises: 'calls of assert(...) and assert.<name>(...) written in the Case file itself, as node:assert does',
    doesNotRecognise: [
      'other assertion libraries, such as expect, chai or the t.* assertions of a test runner',
      'assertions made in an imported helper file',
      'Cases that delegate the judgement to an external program or harness',
      'any language other than JavaScript',
    ],
  },
];
const scannerFor = (file) => SCANNERS.find((s) => s.extensions.some((x) => file.endsWith(x)));

/** { file, assertions, count, scanner, coverage }: coverage is `recognised` (count >= 1), `none-recognised` (the scanner read the file and found no call it recognises: not "no assertions") or `unsupported` (no scanner reads this file: assertions and count are null). */
export async function fingerprint(text, file = 'case.mjs') {
  const scanner = scannerFor(file);
  if (!scanner) return { file: await sha(text), assertions: null, count: null, scanner: null, coverage: 'unsupported' };
  const calls = assertionCalls(text);
  return { file: await sha(text), assertions: await sha(calls.join('\n')), count: calls.length, scanner: scanner.id, coverage: calls.length > 0 ? 'recognised' : 'none-recognised' };
}

const strings = (text) => [...text.matchAll(/(['"])([^'"]*)\1/g)].map((m) => m[2]).filter(Boolean);

/** The ids and claims one Case file declares, read as text, in either quote form. A file may declare no id, or more than one. */
export function readCase(text) {
  return { ids: [...text.matchAll(ID)].map((m) => m[2]), tests: strings(text.match(TESTS)?.[1] ?? '') };
}

/**
 * Every Case file under root, sorted: { cases: [{ id, file, tests, parked }], findings }.
 * A finding makes a file unusable and is never dropped silently: `no-id` (the file declares none) and `duplicate-id`
 * (the id is declared by several files, and none of them is listed; the finding carries the id so a consumer can hold it at UNKNOWN).
 */
export async function collectCases(root) {
  const found = [];
  const findings = [];
  for (const entry of await list(root, { skip: [...SKIPPED], links: 'skip' })) {
    const file = entry.path;
    if (entry.kind !== 'file' || !CASE_FILE.test(file)) continue;
    const text = (await readFile(join(root, file))).toString('utf8');
    const { ids, tests } = readCase(text);
    if (ids.length === 0) findings.push({ kind: 'no-id', files: [file], detail: 'the file declares no export const id' });
    else found.push({ id: ids[0], file, tests, parked: file.endsWith('.red.mjs'), fingerprint: await fingerprint(text, file) });
  }
  const filesOf = new Map();
  for (const c of found) filesOf.set(c.id, [...(filesOf.get(c.id) ?? []), c.file]);
  for (const [id, same] of filesOf) {
    if (same.length > 1) findings.push({ kind: 'duplicate-id', id, files: same, detail: `duplicate id: ${id} is declared by ${same.length} files` });
  }
  const number = (c) => Number(c.id.match(/T(\d+)$/)?.[1] ?? Infinity);
  const cases = found
    .filter((c) => filesOf.get(c.id).length === 1)
    .sort((a, b) => number(a) - number(b) || a.id.localeCompare(b.id) || a.file.localeCompare(b.file));
  findings.sort((a, b) => a.kind.localeCompare(b.kind) || a.files[0].localeCompare(b.files[0]));
  return { cases, findings };
}
