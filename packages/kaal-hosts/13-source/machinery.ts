// The standard Test "machinery only through HOSTS" (REQ20): find direct use of the operating system, Git, GitHub, npm and tar in the source of any folder it is given.
// Target agnostic: the subject comes only from the arguments. It names no package, reads no list and has no exemption of its own; what a finding means is the caller's.
// It reads source text and runs nothing of the subject. What it cannot classify is UNKNOWN with the place named, never PASS and never a guessed FAIL. Erasable TypeScript syntax, Node 24 or later.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Done, Outcome } from './result.ts';

export type MachineryKind = 'os' | 'git' | 'github' | 'npm' | 'tar';
export type MachineryFinding = { file: string; line: number; kind: MachineryKind; text: string };
export type MachineryUnclassified = { file: string; line: number; text: string };
export type MachinerySubject = { folder: string; files: number; findings: MachineryFinding[]; unclassified: MachineryUnclassified[] };
export type MachineryDetail = { subjects: MachinerySubject[] };

const SOURCE = /\.(?:[cm]?js|[cm]?ts)$/;
const SKIPPED = new Set(['node_modules', '.git']);

// Read the source once, as code and strings. `masked` is the text with comments blanked and the content of every string blanked (its quotes stay), so a mention in a comment or a string is never read as code; `literals` are the strings, with the masked text before each one. Line breaks are kept, so a position gives the same line in both.
// Regular expression literals are not parsed: a quote inside one can misplace a boundary. That limit is stated in REQ20.
export type Literal = { value: string; index: number };
export function tokenize(text: string): { masked: string; literals: Literal[] } {
  let masked = '';
  const literals: Literal[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    const n = text[i + 1];
    if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') { masked += ' '; i++; } continue; }
    if (c === '/' && n === '*') {
      masked += '  '; i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) { masked += text[i] === '\n' ? '\n' : ' '; i++; }
      masked += '  '; i += 2; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      masked += c; i++;
      let value = '';
      const index = masked.length;
      while (i < text.length && text[i] !== c) {
        if (text[i] === '\\') { value += text[i]! + (text[i + 1] ?? ''); masked += ' ' + (text[i + 1] === '\n' ? '\n' : ' '); i += 2; continue; }
        if (text[i] === '\n' && c !== '`') break;
        value += text[i]; masked += text[i] === '\n' ? '\n' : ' '; i++;
      }
      literals.push({ value, index });
      if (i < text.length && text[i] === c) { masked += c; i++; }
      continue;
    }
    masked += c; i++;
  }
  return { masked, literals };
}

const lineOf = (text: string, index: number): number => text.slice(0, index).split('\n').length;
const lineText = (text: string, line: number): string => (text.split('\n')[line - 1] ?? '').trim().slice(0, 200);

// What a module specifier means. `null`: not machinery.
function kindOfModule(specifier: string): MachineryKind | null {
  const name = specifier.replace(/^node:/, '');
  if (['child_process', 'os', 'cluster', 'worker_threads'].includes(name)) return 'os';
  if (/^(?:simple-git|isomorphic-git|nodegit|dugite)$/.test(name)) return 'git';
  if (/^(?:octokit|@octokit\/.+)$/.test(name)) return 'github';
  if (/^(?:npm|pacote|libnpm.*|npm-registry-fetch|@npmcli\/.+)$/.test(name)) return 'npm';
  if (/^(?:tar|node-tar|tar-stream|tar-fs|tar-pack)$/.test(name)) return 'tar';
  return null;
}
// What a program started by a literal command means.
function kindOfProgram(command: string): MachineryKind | null {
  const program = (command.trim().split(/\s+/)[0] ?? '').replace(/^.*[\\/]/, '').replace(/\.(?:cmd|exe|bat)$/i, '');
  if (program === 'git') return 'git';
  if (program === 'gh') return 'github';
  if (program === 'npm' || program === 'npx') return 'npm';
  if (program === 'tar' || program === 'bsdtar') return 'tar';
  return null;
}

export function scanSource(text: string): { findings: Omit<MachineryFinding, 'file'>[]; unclassified: Omit<MachineryUnclassified, 'file'>[] } {
  const { masked, literals } = tokenize(text);
  const findings: Omit<MachineryFinding, 'file'>[] = [];
  const unclassified: Omit<MachineryUnclassified, 'file'>[] = [];
  const add = (index: number, kind: MachineryKind) => { const line = lineOf(masked, index); findings.push({ line, kind, text: lineText(text, line) }); };
  for (const lit of literals) {
    const before = masked.slice(0, lit.index - 1);
    // A module named right after `from`, `import`, `import(` or `require(`.
    if (/(?:\bfrom|\bimport\s*\(?|\brequire\s*\()\s*$/.test(before)) { const kind = kindOfModule(lit.value); if (kind) add(lit.index, kind); continue; }
    // A program named right after a call that starts one.
    if (/\b(?:spawn|spawnSync|exec|execSync|execFile|execFileSync)\s*\(\s*$/.test(before)) { const kind = kindOfProgram(lit.value); if (kind) add(lit.index, kind); continue; }
    // An address counts only when it is the target of a call that makes a request. An address that is merely stored, shown or passed on is a mention, not use.
    if (/\b(?:fetch|request|get|post|put|patch|head|axios|got|ky)\s*\(\s*$/.test(before) && /^https?:\/\/\S+$/.test(lit.value)) {
      if (/^https?:\/\/(?:[\w-]+\.)?github(?:usercontent)?\.com(?:[/:?#]|$)/.test(lit.value)) add(lit.index, 'github');
      else if (/^https?:\/\/registry\.npm(?:js)?\.(?:org|com)(?:[/:?#]|$)/.test(lit.value)) add(lit.index, 'npm');
    }
  }
  for (const m of masked.matchAll(/\b(?:require|import)\s*\(\s*(?!['"`\s])/g)) {
    const line = lineOf(masked, m.index!);
    unclassified.push({ line, text: lineText(text, line) });
  }
  for (const m of masked.matchAll(/\bprocess\s*\.\s*platform\b/g)) add(m.index!, 'os');
  findings.sort((a, b) => a.line - b.line || a.kind.localeCompare(b.kind));
  return { findings, unclassified };
}

// Every source file under the folder. A directory or entry that cannot be read is reported and the walk goes on, so what was read is never lost.
function sourceFiles(folder: string): { files: string[]; problems: string[] } {
  const files: string[] = [];
  const problems: string[] = [];
  const walk = (dir: string): void => {
    let entries: string[];
    try { entries = readdirSync(dir).sort(); } catch (e) { problems.push(`${dir} could not be read: ${e instanceof Error ? e.message : String(e)}`); return; }
    for (const entry of entries) {
      if (SKIPPED.has(entry)) continue;
      const path = join(dir, entry);
      try {
        const info = lstatSync(path);
        if (info.isSymbolicLink()) continue;
        if (info.isDirectory()) walk(path);
        else if (info.isFile() && SOURCE.test(entry)) files.push(path);
      } catch (e) { problems.push(`${path} could not be read: ${e instanceof Error ? e.message : String(e)}`); }
    }
  };
  try {
    if (!lstatSync(folder).isDirectory()) return { files, problems: [`${folder} is not a folder`] };
  } catch (e) { return { files, problems: [`${folder} could not be read: ${e instanceof Error ? e.message : String(e)}`] }; }
  walk(folder);
  return { files, problems };
}

// findMachinery(subject): one folder or several. The result lists every finding with file, line and kind. FAIL when there is any finding (a finding is established and never hidden by something that could not be read), else UNKNOWN when a folder or a file could not be read, holds no source, or a construct could not be classified, else PASS.
export function findMachinery(subject: string | string[]): Done {
  const folders = Array.isArray(subject) ? subject : [subject];
  if (folders.length === 0 || folders.some((f) => typeof f !== 'string' || f === '')) throw new TypeError('findMachinery needs one or more subject folders');
  const diagnostics: Done['diagnostics'] = [];
  const subjects: MachinerySubject[] = [];
  let found = false;
  let unknown = false;
  for (const folder of folders) {
    const { files: listed, problems } = sourceFiles(folder);
    const subject: MachinerySubject = { folder, files: listed.length, findings: [], unclassified: [] };
    for (const problem of problems) { unknown = true; diagnostics.push({ code: 'subject-unreadable', message: problem }); }
    if (listed.length === 0 && problems.length === 0) { unknown = true; diagnostics.push({ code: 'no-source', message: `${folder} holds no JavaScript or TypeScript source to scan` }); }
    for (const path of listed) {
      const file = relative(folder, path).split('\\').join('/');
      let text: string;
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path)); } catch { unknown = true; diagnostics.push({ code: 'source-unreadable', message: `${folder}: ${file} could not be read as text` }); continue; }
      const scanned = scanSource(text);
      for (const f of scanned.findings) { found = true; subject.findings.push({ file, ...f }); diagnostics.push({ code: `machinery-${f.kind}`, message: `${folder}: ${file}:${f.line}: ${f.text}` }); }
      for (const u of scanned.unclassified) { unknown = true; subject.unclassified.push({ file, ...u }); diagnostics.push({ code: 'unclassified', message: `${folder}: ${file}:${u.line}: a module is loaded by a computed name, so what it is cannot be told: ${u.text}` }); }
    }
    subjects.push(subject);
  }
  const outcome: Outcome = found ? 'FAIL' : unknown ? 'UNKNOWN' : 'PASS';
  const detail: MachineryDetail = { subjects };
  return { outcome, diagnostics, detail };
}
