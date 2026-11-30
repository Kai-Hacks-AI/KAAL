// Case engineering/T1896 tests: engineering/F250
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const dir = join(repo, 'packages/kaal-engineering/13-source/controls');
export const id = 'engineering/T1896';
export const tests = ['engineering/F250'];
export const title = 'both controls callers pass the seven stations, and the list equals Release\'s';
export async function run() {
  assert.ok(existsSync(join(dir, 'stations.mjs')), '13-source/controls/stations.mjs is absent');
  const { STATIONS } = await import(pathToFileURL(join(dir, 'stations.mjs')).href);
  const release = await import(pathToFileURL(join(repo, 'engineering/release-management/05-src/lib/stations.mjs')).href);
  assert.deepEqual(STATIONS, release.STATIONS);
  assert.equal(STATIONS.length, 7);
  assert.match(readFileSync(join(dir, 'registry-run.mjs'), 'utf8'), /registryAt\([^;]*\{ stations: STATIONS \}\)/);
  assert.match(readFileSync(join(dir, 'evidence-run.mjs'), 'utf8'), /findControls\([^;]*\{ stations: STATIONS \}\)/);
}
