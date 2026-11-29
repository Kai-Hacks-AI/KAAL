#!/usr/bin/env node
// Checks a capability folder against the layout template (references/package-layout.json): in or out of the specification, flagging what is missing (marked required) and what is too much (not named).
// judgeLayout is pure: it reads a template and the tracked file paths of the folder, relative to the folder, and touches nothing.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const NUMBERED = /^\d\d-/;

// `manifest` is the parsed package.json, undefined when the folder has none, null when it exists and does not parse.
export function judgeLayout(template, paths, manifest) {
  if (!template || !Array.isArray(template.folders)) return { verdict: 'UNKNOWN', findings: ['the template cannot be read'] };
  if (!Array.isArray(paths) || paths.length === 0) return { verdict: 'UNKNOWN', findings: ['the folder holds no tracked file'] };
  const findings = [];
  const top = new Set(paths.map((p) => p.split('/')[0]).filter((n, i) => paths[i].includes('/')));
  const known = new Map(template.folders.map((f) => [f.name, f]));
  const legacy = template.legacy ?? {}; const homes = template.homes ?? {};
  for (const name of [...top].sort()) if (NUMBERED.test(name) && !known.has(name)) findings.push(legacy[name] ? `${name} is the old name of ${legacy[name]}` : `${name} is a numbered folder the layout does not have`);
  // Outside the specification: every tracked file at the root and every folder that the template does not name.
  const rootNames = [...(template.root ?? []).map((r) => r.name), ...(template.rootTooling ?? [])];
  const rootFile = (n) => rootNames.some((r) => new RegExp(`^${r.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(n));
  const topFiles = paths.filter((p) => !p.includes('/'));
  for (const n of [...new Set(topFiles)].sort()) if (!rootFile(n)) findings.push(`${n} is a file the layout does not have`);
  for (const name of [...top].sort()) if (!NUMBERED.test(name) && !known.has(name)) findings.push(homes[name] ? `${name} is a folder the layout does not have, it goes to ${[].concat(homes[name]).join(' or ')}` : (template.classify ?? []).includes(name) ? `${name} is a folder the layout does not have, classify by purpose` : `${name} is a folder the layout does not have, it has no home yet: amend the layout`);
  // Inside the specification but missing: what the template marks required.
  for (const r of template.root ?? []) if (r.required && !topFiles.includes(r.name)) findings.push(`${r.name} is missing`);
  for (const f of template.folders) if (f.required && !top.has(f.name)) findings.push(`${f.name} is missing`);
  for (const f of template.folders) {
    if (!top.has(f.name)) continue;
    const under = paths.filter((p) => p.startsWith(`${f.name}/`)).map((p) => p.slice(f.name.length + 1));
    if (f.name === 'dist') findings.push('dist is committed');
    if (f.verifiedBy && !under.some((p) => p.startsWith(`${f.verifiedBy}/`))) findings.push(`${f.name} holds no ${f.verifiedBy}`);
    if (f.closed) {
      for (const child of new Set(under.filter((p) => p.includes('/')).map((p) => p.split('/')[0]))) if (!f.children.includes(child)) findings.push(`${f.name} holds ${child}, which the layout does not have`);
    }
  }
  if (manifest === null) {
    if (!findings.length) return { verdict: 'UNKNOWN', findings: ['package.json cannot be read'] };
    findings.push('package.json cannot be read');
  } else if (manifest && typeof manifest === 'object') {
    // Shipped code ships from dist only: main, bin, exports and files may point nowhere else.
    const strings = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
    const out = [manifest.main, manifest.bin, manifest.exports, manifest.files].flatMap(strings).filter((s) => !/^(\.\/)?dist(\/|$)/.test(s) && s !== './package.json');
    if (out.length) findings.push(`package.json ships from the root (${[...new Set(out)].join(', ')}), ship from dist`);
  }
  return { verdict: findings.length ? 'FAIL' : 'PASS', findings };
}

// The workspace folder (packages/) holds only packages, plus the two files the Owner named.
const WORKSPACE_FILES = ['AGENTS.md', 'README.md'];
export function judgeWorkspace(paths) {
  if (!Array.isArray(paths) || paths.length === 0) return { verdict: 'UNKNOWN', findings: ['the folder holds no tracked file'] };
  const findings = [];
  for (const p of paths) {
    const [first, ...rest] = p.split('/');
    if (rest.length === 0) { if (!WORKSPACE_FILES.includes(first)) findings.push(`${first} is a file the workspace does not allow`); }
    else if (NUMBERED.test(first)) findings.push(`${first} is a numbered folder; the workspace holds only packages`);
  }
  const unique = [...new Set(findings)];
  return { verdict: unique.length ? 'FAIL' : 'PASS', findings: unique };
}

const CODE = { PASS: 0, FAIL: 1, UNKNOWN: 2 };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const workspace = args[0] === '--workspace';
  const [templatePath, folder] = workspace ? [undefined, args[1]] : args;
  let result;
  try {
    if (workspace) {
      const paths = execFileSync('git', ['-C', folder, 'ls-files', '--', '.'], { encoding: 'utf8' }).split('\n').filter(Boolean);
      result = judgeWorkspace(paths);
    } else {
    const template = JSON.parse(readFileSync(templatePath ?? join(dirname(fileURLToPath(import.meta.url)), '../references/package-layout.json'), 'utf8'));
    const paths = execFileSync('git', ['-C', folder, 'ls-files', '--', '.'], { encoding: 'utf8' }).split('\n').filter(Boolean);
    let manifest;
    if (paths.includes('package.json')) { try { manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')); } catch { manifest = null; } }
    result = judgeLayout(template, paths, manifest);
    }
  } catch (e) {
    result = { verdict: 'UNKNOWN', findings: [`cannot judge: ${String(e.message).split('\n')[0]}`] };
  }
  console.log(`${result.verdict}${result.findings.length ? `: ${result.findings.join('; ')}` : ''}`);
  process.exit(CODE[result.verdict]);
}
