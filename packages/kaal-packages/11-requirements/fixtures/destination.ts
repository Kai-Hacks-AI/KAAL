import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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

// The destination's own write boundary. A protected destination refuses to replace an existing package version.
export function put(directory, name, bytes, { protectedDestination = true } = {}) {
  writeFileSync(join(directory, name), bytes, { flag: protectedDestination ? 'wx' : 'w' });
}

// The protection result for a destination, established by probing a disposable copy of its boundary: write a version,
// attempt a second write to it, and record whether the existing bytes stayed intact. The probe never touches the real
// destination, which stays empty.
export function probeNoOverwrite(destination, options = {}) {
  const probe = mkdtempSync(join(tmpdir(), 'kaal-protection-probe-'));
  try {
    const original = Buffer.from('original bytes');
    put(probe, 'probe-1.0.0.tgz', original, options);
    try {
      put(probe, 'probe-1.0.0.tgz', Buffer.from('second write'), options);
    } catch {
      // A protected destination refuses the second write.
    }
    const intact = readFileSync(join(probe, 'probe-1.0.0.tgz')).equals(original);
    return { destination, protection: 'no-overwrite', verified: intact };
  } finally {
    rmSync(probe, { recursive: true, force: true });
  }
}
