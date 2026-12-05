// What holds on this host (HOSTS CHG5, REQ8). Each fact is established by trying it, never by reading the platform's name.
// holds: the trial succeeded. does-not-hold: the trial was carried out and the host refused it. unknown: the trial could not be carried out or was inconclusive.
// A missing tool or an unusable folder is not evidence that a host cannot do something, so it is unknown. Erasable TypeScript syntax, Node 24 or later.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type State = 'holds' | 'does-not-hold' | 'unknown';
export type Part = { state: State; evidence: string };
export type Fact = { fact: string; state: State; evidence: string; fifo: Part; socket: Part };

// Errors that say nothing about the host's ability: the trial itself was disturbed.
const DISTURBED = ['EADDRINUSE', 'ENAMETOOLONG', 'EMFILE', 'ENOSPC', 'ENOMEM'];

function trySocket(dir: string): Promise<Part> {
  return new Promise((ok) => {
    const server = createServer();
    server.on('error', (e: NodeJS.ErrnoException) => ok(DISTURBED.includes(e.code ?? '')
      ? { state: 'unknown', evidence: `listening on a Unix-domain socket path was disturbed (${e.code}), which says nothing about support` }
      : { state: 'does-not-hold', evidence: `the host refused to listen on a Unix-domain socket path (${e.code ?? 'error'})` }));
    server.listen(join(dir, 's.sock'), () => server.close(() => ok({ state: 'holds', evidence: 'a server listened on a Unix-domain socket path in a directory' })));
  });
}

function tryFifo(dir: string): Part {
  const path = join(dir, 'f');
  const r = spawnSync('mkfifo', [path], { encoding: 'utf8' });
  if (r.error) return { state: 'unknown', evidence: 'mkfifo could not be run here, which does not show that the host has no FIFO' };
  if (r.status === 0) {
    try { if (statSync(path).isFIFO()) return { state: 'holds', evidence: 'mkfifo made a FIFO in a directory' }; } catch { /* checked below */ }
    return { state: 'unknown', evidence: 'mkfifo succeeded but the entry is not a FIFO, so the trial is inconclusive' };
  }
  return r.stderr.trim() !== ''
    ? { state: 'does-not-hold', evidence: 'the host refused to make a FIFO with mkfifo' }
    : { state: 'unknown', evidence: 'mkfifo failed without saying why, so the trial is inconclusive' };
}

export async function hostFacts(): Promise<Fact[]> {
  let dir: string | undefined;
  try { dir = mkdtempSync(join(tmpdir(), 'kaal-hosts-')); } catch { /* no usable folder: every trial is unknown */ }
  const unusable: Part = { state: 'unknown', evidence: 'no temporary folder could be made to try it in' };
  try {
    const socket = dir ? await trySocket(dir) : unusable;
    const fifo = dir ? tryFifo(dir) : unusable;
    // A half-established fact is unknown: it holds only when both hold, and does not hold when either is refused.
    const state: State = fifo.state === 'holds' && socket.state === 'holds' ? 'holds' : fifo.state === 'does-not-hold' || socket.state === 'does-not-hold' ? 'does-not-hold' : 'unknown';
    return [{ fact: 'special-entries', state, evidence: `FIFO: ${fifo.evidence}; socket: ${socket.evidence}`, fifo, socket }];
  } finally { if (dir) rmSync(dir, { recursive: true, force: true }); }
}
