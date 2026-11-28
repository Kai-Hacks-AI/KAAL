// The shared set-up of the Cases of engineering/F107: a small product in a temporary directory, and the tool of engineering/acceptance/readiness/product-readiness.mjs.
import { join } from 'node:path';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
export const root = new URL(import.meta.url).pathname.split('/packages/')[0];
export const dir = join(root, 'engineering/acceptance/readiness');
export const tool = join(dir, 'product-readiness.mjs');
export const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : null);

const READMEC = ['What it is', 'What it can do', 'Who it is for and when to use it', 'How to use it', 'What it does not do', 'Status'];
const AGENTSC = ['Orient', 'Discover', 'Consume', 'Do not'];
const doc = (title, chapters, body) => `# ${title}\n\n${chapters.map((c) => `## ${c}\n\n${body}\n`).join('\n')}`;

/** A product with a bin `widget` and a script `skills/widget/scripts/frob.mjs`; `without` drops parts of it. */
export function product({ readme = true, agents = true, dropChapter = false, nameBin = true, nameScript = true } = {}) {
  const p = mkdtempSync(join(tmpdir(), 'f107-'));
  mkdirSync(join(p, 'bin')); mkdirSync(join(p, 'skills/widget/scripts'), { recursive: true });
  writeFileSync(join(p, 'package.json'), JSON.stringify({ name: 'widget', bin: { widget: 'bin/widget.mjs' }, files: ['bin', 'skills'] }));
  writeFileSync(join(p, 'bin/widget.mjs'), '');
  writeFileSync(join(p, 'skills/widget/scripts/frob.mjs'), '');
  const body = `${nameBin ? 'widget ' : ''}${nameScript ? 'frob.mjs ' : ''}`;
  const chapters = dropChapter ? READMEC.slice(1) : READMEC;
  if (readme) writeFileSync(join(p, 'README.md'), doc('widget', chapters, body));
  if (agents) writeFileSync(join(p, 'AGENTS.md'), doc('widget', AGENTSC, body));
  return p;
}

export function run(args) {
  const r = spawnSync('node', [tool, ...args], { encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
