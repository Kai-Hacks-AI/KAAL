import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The destination's approval happens at the destination boundary, not in any KAAL command. A Case plays that act here:
// it publishes what the destination holds in staging, with the dist-tag the staged record names.
export function approve(destination) {
  const staging = join(destination, 'staging');
  const record = JSON.parse(readFileSync(join(staging, 'staged.json'), 'utf8'));
  const tarball = record.tarball;
  renameSync(join(staging, tarball), join(destination, tarball));
  const tags = join(destination, 'dist-tags.json');
  const current = existsSync(tags) ? JSON.parse(readFileSync(tags, 'utf8')) : {};
  writeFileSync(tags, JSON.stringify({ ...current, [record.distTag]: record.version }, null, 2) + '\n');
  return tarball;
}
