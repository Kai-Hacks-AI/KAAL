// The shared set-up of the Cases of engineering/F107: a small product in a temporary directory (packed with `npm pack` where a packed artifact is needed), and the tool of engineering/acceptance/readiness/product-readiness.mjs.
import { join } from 'node:path';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
export const root = new URL(import.meta.url).pathname.split('/packages/')[0];
export const dir = join(root, 'engineering/acceptance/readiness');
export const tool = join(dir, 'product-readiness.mjs');
export const read = (rel) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : null);

export const README = ['What it is', 'What it can do', 'Who it is for and when to use it', 'How to use it', 'What it does not do', 'Status'];
export const AGENTS = ['Orient', 'Discover', 'Consume', 'Do not'];
const doc = (title, chapters, items) => `# ${title}\n\n${chapters.map((c) => `## ${c}\n\n${items.map((i) => `- \`${i}\` is documented here.`).join('\n')}\n`).join('\n')}`;

/** A product with the public entry points: bin `widget`, skill `widget-skill`, and an internal script `skills/widget-skill/scripts/internal-frob.mjs` that needs no mention. */
export function product({ readme = true, agents = true, dropChapter = false, nameBin = true, nameSkill = true, ghost = false, internalNamed = false, shipSkills = true } = {}) {
  const p = mkdtempSync(join(tmpdir(), 'f107-'));
  mkdirSync(join(p, 'bin'));
  mkdirSync(join(p, 'skills/widget-skill/scripts'), { recursive: true });
  writeFileSync(join(p, 'package.json'), JSON.stringify({ name: 'widget', version: '1.0.0', bin: { widget: 'bin/widget.mjs' }, files: shipSkills ? ['bin', 'skills', 'README.md', 'AGENTS.md'] : ['bin', 'README.md', 'AGENTS.md'] }));
  writeFileSync(join(p, 'bin/widget.mjs'), '');
  writeFileSync(join(p, 'skills/widget-skill/SKILL.md'), '# widget-skill\n');
  writeFileSync(join(p, 'skills/widget-skill/scripts/internal-frob.mjs'), '');
  const body = [nameBin && 'widget', nameSkill && 'widget-skill', ghost && 'ghost-tool', internalNamed && 'internal-frob.mjs'].filter(Boolean);
  const chapters = dropChapter ? README.slice(1) : README;
  if (readme) writeFileSync(join(p, 'README.md'), doc('widget', chapters, body));
  if (agents) writeFileSync(join(p, 'AGENTS.md'), doc('widget', AGENTS, body));
  return p;
}

/** Packs a product directory as npm would and returns the path of the tarball. */
export function pack(p) {
  const out = mkdtempSync(join(tmpdir(), 'f107-pack-'));
  const r = spawnSync('npm', ['pack', '--pack-destination', out, '--ignore-scripts', '--silent'], { cwd: p, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`npm pack failed: ${r.stderr}`);
  return join(out, readdirSync(out)[0]);
}

export function run(args) {
  const r = spawnSync('node', [tool, ...args], { encoding: 'utf8' });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}
