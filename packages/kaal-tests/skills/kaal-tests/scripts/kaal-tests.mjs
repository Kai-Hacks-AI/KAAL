#!/usr/bin/env node
import { constants, copyFileSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function installFile(source, target) {
  if (fileURLToPath(source) === target) return;
  mkdirSync(dirname(target), { recursive: true });
  try {
    copyFileSync(source, target, constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!readFileSync(source).equals(readFileSync(target))) {
      throw new Error(`Deployment file already exists with different content: ${target}`);
    }
  }
}


const CODE = ['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'];
const SKIP = new Set(['node_modules', '.git', 'dist', 'fixtures', '20-learnings']);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function listOf(value) {
  const inner = value.trim().replace(/^\[/, '').replace(/\]$/, '');
  return inner.split(',').map((item) => item.trim()).filter(Boolean);
}

function fields(block) {
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (match) out[match[1]] = match[2].trim();
  }
  return out;
}

function caseFrontmatter(text) {
  const match = /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\//.exec(text);
  return match ? { meta: fields(match[1]), rest: text.slice(match[0].length) } : undefined;
}

function targetFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  return match ? { meta: fields(match[1]), rest: text.slice(match[0].length) } : undefined;
}

// Blank the contents of comments and string literals, keeping each string in a table, so rules look at code only.
function codeOf(text) {
  const strings = [];
  let out = '';
  for (let i = 0; i < text.length; ) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && text[i + 1] === '*') { const end = text.indexOf('*/', i + 2); i = end < 0 ? text.length : end + 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1;
      strings.push(text.slice(i + 1, j));
      out += ` S${strings.length - 1} `;
      i = j + 1;
      continue;
    }
    out += c;
    i++;
  }
  return { code: out, strings };
}

const RUNS = /\b(?:spawn|spawnSync|execFile|execFileSync|fork)\s*\(\s*process\.execPath\s*,\s*\[\s*S(\d+)/g;
const EXEC = /\b(?:exec|execSync)\s*\(\s*S(\d+)/g;
const READS = /\b(?:readFileSync|readFile|createReadStream)\s*\(\s*S(\d+)/g;

function matches(code, strings, pattern, test) {
  for (const match of code.matchAll(pattern)) if (test(strings[Number(match[1])])) return true;
  return false;
}

function checkTestCases(dir) {
  const root = resolve(dir);
  const files = walk(root);
  const cases = [];
  const targets = [];
  for (const file of files) {
    const ext = extname(file);
    if (CODE.includes(ext)) {
      const text = readFileSync(file, 'utf8');
      const front = caseFrontmatter(text);
      if (front) cases.push({ file, text, ...front, verifies: listOf(front.meta.verifies ?? '') });
    } else if (ext === '.md') {
      const text = readFileSync(file, 'utf8');
      const front = targetFrontmatter(text);
      const named = /^(REQ|NFR|G|B|INT|ARC)\d+/.test(basename(file));
      if (front && (front.meta.id || front.meta.guid || named)) targets.push({ file, text, ...front });
      else if (named) targets.push({ file, text, meta: {}, rest: text });
    }
  }
  const violations = [];
  const flag = (file, rule) => violations.push({ file: relative(root, file).split('\\').join('/'), rule });
  const byGuid = new Map(targets.filter((t) => t.meta.guid).map((t) => [t.meta.guid, t]));
  const verified = new Set(cases.flatMap((c) => c.verifies));
  const caseIds = cases.map((c) => c.meta.id).filter(Boolean);
  const caseGuids = cases.map((c) => c.meta.guid).filter(Boolean);
  for (const c of cases) {
    const { code, strings } = codeOf(c.rest);
    if (matches(code, strings, RUNS, (s) => s === '--test') || matches(code, strings, EXEC, (s) => s.includes('--test'))) flag(c.file, 'runs-another-case');
    if (matches(code, strings, READS, (s) => /\.(?:tap|log|xml)$|report/i.test(s))) flag(c.file, 'reads-case-output');
    if (c.verifies.length === 0) { flag(c.file, 'case-without-verifies'); continue; }
    const resolved = c.verifies.map((guid) => byGuid.get(guid));
    if (resolved.some((t) => !t)) flag(c.file, 'unresolved-verifies');
    if (resolved.some((t) => t && dirname(t.file) !== dirname(c.file))) flag(c.file, 'case-not-beside-target');
  }
  for (const t of targets) {
    if (!t.meta.id || !t.meta.guid) { flag(t.file, 'target-without-id-or-guid'); continue; }
    if (!verified.has(t.meta.guid)) flag(t.file, 'unverified-target');
    const body = t.rest;
    if (caseGuids.some((guid) => body.includes(guid)) || caseIds.some((id) => new RegExp(`\\b${id}\\b`).test(body))) flag(t.file, 'stored-reverse-link');
  }
  violations.sort((a, b) => (a.file + a.rule).localeCompare(b.file + b.rule));
  return { schema: 'kaal-tests/check-test-cases@1', violations };
}

function main(args) {
  const [command, testFile] = args;
  if (command === 'init' && args.length === 1) {
    const deployment = resolve('.kaal', 'kaal-tests');
    installFile(new URL('../SKILL.md', import.meta.url), resolve(deployment, 'SKILL.md'));
    installFile(new URL(import.meta.url), resolve(deployment, 'scripts', 'kaal-tests.mjs'));
    return 0;
  }
  if (command === 'run' && args.length === 2 && testFile) {
    const file = resolve(testFile);
    if (!statSync(file).isFile()) throw new Error(`Expected one test file: ${testFile}`);
    if (!['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'].includes(extname(file))) {
      console.log(`UNKNOWN: ${testFile} has nothing executable`);
      return 3;
    }
    const result = spawnSync(process.execPath, ['--test', file], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.signal) throw new Error(`Test stopped by ${result.signal}`);
    return result.status;
  }
  if (command === 'check-test-cases' && args.length === 2 && testFile) {
    const dir = resolve(testFile);
    if (!statSync(dir).isDirectory()) throw new Error(`Expected one package directory: ${testFile}`);
    console.log(JSON.stringify(checkTestCases(dir), null, 2));
    return 0;
  }
  console.error('Usage: kaal-tests init | kaal-tests run <test-file> | kaal-tests check-test-cases <package-dir>');
  return 2;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(`kaal-tests: ${error.message}`);
  process.exitCode = 2;
}
