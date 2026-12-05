import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { buildBoots, install, run } from './boots-build.ts';

export const concepts = ['Capability', 'Agent', 'Skill', 'Exchange'];

// A clean consumer with only BOOTS installed and `kaal init` run through its installed entry point.
export function initConsumer(context: { after: (fn: () => void) => void }) {
  const { work, tarball } = buildBoots(context);
  const consumer = join(work, 'consumer');
  install(consumer, work, [tarball]);
  const instructions = join(consumer, 'agent config', 'AGENTS.md');
  mkdirSync(dirname(instructions));
  const original = '# Consumer instructions\n\nUse the available Skills.\n';
  writeFileSync(instructions, original);
  const bootRoot = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');
  const bin = join(bootRoot, JSON.parse(readFileSync(join(bootRoot, 'package.json'), 'utf8')).bin.kaal);
  const init = () => run(process.execPath, [bin, 'init', '--instructions', 'agent config/AGENTS.md'], consumer);
  // Discovery starts at the consumer's agent instructions and follows the registered link.
  const discover = () => {
    const links = [...readFileSync(instructions, 'utf8').matchAll(/\]\(<([^>]+)>\)/g)].map(match => match[1]);
    assert.equal(links.length, 1);
    const entry = resolve(dirname(instructions), links[0]);
    const definitions = Object.fromEntries(concepts.map(name => {
      const link = new RegExp(`\\[${name}\\]\\(<?([^)>]+)>?\\)`).exec(readFileSync(entry, 'utf8'));
      assert.ok(link, `The standard links its ${name} definition.`);
      return [name, readFileSync(resolve(dirname(entry), link[1]), 'utf8')];
    }));
    return { entry, definitions };
  };
  return { work, consumer, instructions, original, init, discover, files: () => readdirSync(join(consumer, '.kaal'), { recursive: true }).sort() };
}
