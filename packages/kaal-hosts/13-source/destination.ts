// What a distribution destination holds (CHG6, REQ9). Read only: the npmjs adapter asks the registry and writes nothing to it.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Diagnostic } from '@kaihacksai/kaal-shares';
import { Unreachable } from './github-app.ts';

export type Done = { outcome: 'PASS' | 'FAIL' | 'UNKNOWN'; diagnostics: Diagnostic[]; detail?: unknown };
const PRODUCTION = 'https://registry.npmjs.org';
const loopback = (u: URL) => ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
const finish = (outcome: Done['outcome'], code: string, message: string): Done => ({ outcome, diagnostics: [{ code, message }] });

type Answer = { done: Done } | { origin: string; packument: any } | { origin: string; absent: true };

// One GET of the package's registry answer, classified. A registry that cannot be reached is an execution error, never a finding.
async function ask(destination: string, name: string, registry: string | undefined): Promise<Answer> {
  if (destination !== 'npmjs') return { done: finish('FAIL', 'destination-unknown', `no adapter for destination ${destination}`) };
  let origin: URL;
  try { origin = new URL(registry ?? PRODUCTION); } catch { return { done: finish('FAIL', 'registry-origin-untrusted', 'the registry is not a URL') }; }
  if (origin.origin !== PRODUCTION && !loopback(origin)) return { done: finish('FAIL', 'registry-origin-untrusted', 'the registry is neither npmjs nor loopback') };
  let res: Response;
  try { res = await fetch(`${origin.origin}/${encodeURIComponent(name)}`, { redirect: 'manual', headers: { accept: 'application/json', 'user-agent': 'kaal-hosts' } }); }
  catch { throw new Unreachable('the registry could not be reached'); }
  if (res.status === 404) return { origin: origin.origin, absent: true };
  if (res.status !== 200) return { done: finish('UNKNOWN', 'destination-unreadable', `the registry answered ${res.status}`) };
  let packument: any;
  try { packument = await res.json(); } catch { return { done: finish('UNKNOWN', 'destination-unreadable', 'the registry answer is not JSON') }; }
  if (typeof packument !== 'object' || packument === null || typeof packument.name !== 'string') return { done: finish('UNKNOWN', 'destination-unreadable', 'the registry answer is not a package answer') };
  if (packument.name !== name) return { done: finish('UNKNOWN', 'answer-mismatch', 'the registry answered for another package') };
  return { origin: origin.origin, packument };
}

const channelsOf = (p: any): Record<string, string> => Object.fromEntries(Object.entries(p?.['dist-tags'] ?? {}).filter(([, v]) => typeof v === 'string')) as Record<string, string>;

export async function readDestination(input: { destination: string; name: string; version: string; registry?: string }): Promise<Done> {
  const a = await ask(input.destination, input.name, input.registry);
  if ('done' in a) return a.done;
  const base = { destination: input.destination, name: input.name, version: input.version };
  if ('absent' in a) return { outcome: 'PASS', diagnostics: [], detail: { ...base, state: 'absent', integrity: null, channels: {}, available: null } };
  const v = a.packument.versions?.[input.version];
  if (!v) return { outcome: 'PASS', diagnostics: [], detail: { ...base, state: 'absent', integrity: null, channels: channelsOf(a.packument), available: null } };
  return { outcome: 'PASS', diagnostics: [], detail: { ...base, state: 'published', integrity: typeof v.dist?.integrity === 'string' ? v.dist.integrity : null, channels: channelsOf(a.packument), available: typeof v.dist?.tarball === 'string' } };
}

export async function retrieveDestination(input: { destination: string; name: string; version: string; registry?: string; out: string }): Promise<Done> {
  const a = await ask(input.destination, input.name, input.registry);
  if ('done' in a) return a.done;
  const v = 'absent' in a ? undefined : a.packument.versions?.[input.version];
  if (!v || typeof v.dist?.tarball !== 'string') return finish('FAIL', 'not-held', `the destination holds no retrievable ${input.name}@${input.version}`);
  let url: URL;
  try { url = new URL(v.dist.tarball); } catch { return finish('UNKNOWN', 'destination-unreadable', 'the listed tarball is not a URL'); }
  // The bytes come only from the registry that was asked.
  if (url.origin !== a.origin) return finish('FAIL', 'tarball-origin-untrusted', 'the listed tarball is on another origin');
  let res: Response;
  try { res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'kaal-hosts' } }); }
  catch { throw new Unreachable('the registry could not be reached'); }
  if (res.status !== 200) return finish('UNKNOWN', 'destination-unreadable', `the registry answered ${res.status} for the tarball`);
  const bytes = Buffer.from(await res.arrayBuffer());
  mkdirSync(input.out, { recursive: true });
  const path = join(input.out, `${input.name.replace(/[@/]/g, '-').replace(/^-+/, '')}-${input.version}.tgz`);
  writeFileSync(path, bytes);
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  return { outcome: 'PASS', diagnostics: [], detail: { path, integrity, claimedIntegrity: typeof v.dist.integrity === 'string' ? v.dist.integrity : null } };
}
