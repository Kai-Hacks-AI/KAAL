#!/usr/bin/env node
// kaal-releases composition <release-dir>: is the declared composition of a Release well formed? Reads only release.md.
// The result, exit codes and help are the common KAAL command contract of SHARES; nothing else is imported.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

type Diagnostic = { code: string; message: string };

const SPEC = {
  command: 'kaal-releases',
  purpose: 'declare a Release: its identity, version and composition',
  usage: 'kaal-releases composition <release-dir>',
  examples: ['kaal-releases composition release/'],
};

type Deliverable = { name: string; version: string };
type Problem = { deliverable: string; reason: string };

const emit = (input: Parameters<typeof createResult>[0]): never => {
  const result = createResult(input);
  process.stdout.write(serialize(result) + '\n');
  process.exit(exitCodeOf(result));
};

function frontmatter(text: string): Record<string, string> {
  const head = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const out: Record<string, string> = {};
  for (const line of head.split(/\r?\n/)) {
    const m = /^([A-Za-z_-]+):\s*(.*)$/.exec(line);
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

function composition(dir: string): void {
  const tool = 'kaal-releases composition';
  let text: string;
  try {
    text = readFileSync(join(dir, 'release.md'), 'utf8');
  } catch {
    return unknown('RELEASE_UNREADABLE', 'release.md is missing or unreadable, so nothing can be concluded');
  }
  const fm = frontmatter(text);
  const version = fm.version ?? '';
  const raw = (fm.contents ?? '').replace(/^\[|\]$/g, '').split(',').map((s) => s.trim()).filter(Boolean);
  if (version === '') return unknown('VERSION_MISSING', 'the Release declares no version');
  if (raw.length === 0) return unknown('CONTENTS_MISSING', 'the Release declares no deliverables');

  const contents: Deliverable[] = [];
  const problems: Problem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    const at = entry.lastIndexOf('@');
    const name = at > 0 ? entry.slice(0, at) : entry;
    const v = at > 0 ? entry.slice(at + 1) : '';
    if (v === '') {
      problems.push({ deliverable: name, reason: 'the deliverable declares no version' });
      continue;
    }
    if (seen.has(name)) {
      problems.push({ deliverable: name, reason: 'the deliverable is listed more than once' });
      continue;
    }
    seen.add(name);
    contents.push({ name, version: v });
  }
  const diagnostics: Diagnostic[] = problems.map((p) => ({ code: 'COMPOSITION_PROBLEM', message: `${p.deliverable}: ${p.reason}` }));
  emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: problems.length === 0 ? 'PASS' : 'FAIL', diagnostics, detail: { version, contents, problems } });

  function unknown(code: string, message: string): never {
    return emit({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'UNKNOWN', diagnostics: [{ code, message }] });
  }
}

const args = process.argv.slice(2);
if (isHelpRequest(args)) {
  process.stdout.write(helpText(SPEC));
  process.exit(0);
}
if (args[0] === 'composition' && args.length === 2) composition(args[1]);
emit({ tool: 'kaal-releases', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: `usage: ${SPEC.usage}` }] });
