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

// Replace comments by blanks, keeping line breaks and the text of strings, so a mention in a comment is never a finding.
// Regular expression literals are not parsed: a quote inside one can misplace a comment boundary. That limit is stated in REQ20.
export function withoutComments(text: string): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    const n = text[i + 1];
    if (c === '/' && n === '/') { while (i < text.length && text[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') {
      out += '  '; i += 2;
      while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) { out += text[i] === '\n' ? '\n' : ' '; i++; }
      out += '  '; i += 2; continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      out += c; i++;
      while (i < text.length && text[i] !== c) {
        if (text[i] === '\\') { out += text[i]! + (text[i + 1] ?? ''); i += 2; continue; }
        if (text[i] === '\n' && c !== '`') break;
        out += text[i]; i++;
      }
      if (i < text.length) { out += text[i]; i++; }
      continue;
    }
    out += c; i++;
  }
  return out;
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
  const code = withoutComments(text);
  const findings: Omit<MachineryFinding, 'file'>[] = [];
  const unclassified: Omit<MachineryUnclassified, 'file'>[] = [];
  const add = (index: number, kind: MachineryKind) => { const line = lineOf(code, index); findings.push({ line, kind, text: lineText(text, line) }); };
  for (const m of code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)(['"`])([^'"`\n]+)\1/g)) {
    const kind = kindOfModule(m[2]!);
    if (kind) add(m.index!, kind);
  }
  for (const m of code.matchAll(/\b(?:require|import)\s*\(\s*(?!['"`\s])/g)) {
    const line = lineOf(code, m.index!);
    unclassified.push({ line, text: lineText(text, line) });
  }
  for (const m of code.matchAll(/\bprocess\s*\.\s*platform\b/g)) add(m.index!, 'os');
  for (const m of code.matchAll(/\b(?:spawn|spawnSync|exec|execSync|execFile|execFileSync)\s*\(\s*(['"`])([^'"`\n]*)\1/g)) {
    const kind = kindOfProgram(m[2]!);
    if (kind) add(m.index!, kind);
  }
  for (const m of code.matchAll(/https?:\/\/(?:[\w-]+\.)?github(?:usercontent)?\.com\b/g)) add(m.index!, 'github');
  for (const m of code.matchAll(/https?:\/\/registry\.npm(?:js)?\.(?:org|com)\b/g)) add(m.index!, 'npm');
  findings.sort((a, b) => a.line - b.line || a.kind.localeCompare(b.kind));
  return { findings, unclassified };
}

function sourceFiles(folder: string): string[] | { problem: string } {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir).sort()) {
      if (SKIPPED.has(entry)) continue;
      const path = join(dir, entry);
      const info = lstatSync(path);
      if (info.isSymbolicLink()) continue;
      if (info.isDirectory()) walk(path);
      else if (info.isFile() && SOURCE.test(entry)) files.push(path);
    }
  };
  try {
    if (!lstatSync(folder).isDirectory()) return { problem: `${folder} is not a folder` };
    walk(folder);
  } catch (e) { return { problem: `${folder} could not be read: ${e instanceof Error ? e.message : String(e)}` }; }
  return files;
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
    const listed = sourceFiles(folder);
    if (!Array.isArray(listed)) { unknown = true; diagnostics.push({ code: 'subject-unreadable', message: listed.problem }); subjects.push({ folder, files: 0, findings: [], unclassified: [] }); continue; }
    const subject: MachinerySubject = { folder, files: listed.length, findings: [], unclassified: [] };
    if (listed.length === 0) { unknown = true; diagnostics.push({ code: 'no-source', message: `${folder} holds no JavaScript or TypeScript source to scan` }); }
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
