// npmjs: the npm registry and the npm program as host machinery (HOSTS CHG18, REQ15). View, fetch with a rehash, pack offline, stage.
// Generic: the caller passes names, versions, files and tags. HOSTS decides no version, no tag name and no dist-tag, and knows no Publisher and no release rule.
// What HOSTS cannot classify is UNKNOWN, never a guessed value. Erasable TypeScript syntax, Node 24 or later.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { readArchiveFile } from './archive.ts';
import { HostsError } from './files.ts';
import type { Done, Outcome } from './result.ts';

const PRODUCTION = 'https://registry.npmjs.org';
const NAME = /^(?:@[a-z0-9~][a-z0-9._~-]*\/)?[a-z0-9~][a-z0-9._~-]*$/;
const loopback = (u: URL) => ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
const result = (outcome: Outcome, code: string, message: string, detail?: unknown): Done => ({ outcome, diagnostics: [{ code, message }], ...(detail === undefined ? {} : { detail }) });
export const sha512 = (bytes: Uint8Array): string => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

// The registry the caller names: https anywhere, plain http only to a loopback address (a test double). Anything else is an invalid invocation.
function registryOf(registry: string | undefined): URL {
  let url: URL;
  try { url = new URL(registry ?? PRODUCTION); } catch { throw new HostsError('USAGE', `the registry ${String(registry)} is not an address`); }
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback(url))) throw new HostsError('USAGE', 'the registry must be https, or http to a loopback address');
  return url;
}
const checkName = (name: unknown): string => {
  if (typeof name !== 'string' || !NAME.test(name)) throw new HostsError('USAGE', `${String(name)} is not a package name`);
  return name;
};

// What the package document states about one version. A field the document does not state is `null` (not stated): never `false`, never an inferred "not configured".
// The attestations a version states in its `dist`: the address of the attestation bundle and the predicate type of its provenance, as stated.
export type Attestations = { url: string | null; provenance: { predicateType: string | null } | null };
export type TrustedPublisher = { id: string | null; oidcConfigId: string | null };
export type VersionView = {
  version: string; integrity: string | null; shasum: string | null; tarball: string | null; time: string | null; state: 'published';
  stub: boolean | null; npmUser: string | null; trustedPublisher: TrustedPublisher | null; approver: unknown; attestations: Attestations | null;
};
export type PackageView = { name: string; registry: string; exists: boolean; distTags: Record<string, string>; time: Record<string, string>; versions: VersionView[]; stagedVersions: null };

const str = (x: unknown): string | null => (typeof x === 'string' ? x : null);
const statedAttestations = (x: any): Attestations | null => (typeof x === 'object' && x !== null ? { url: str(x.url), provenance: typeof x.provenance === 'object' && x.provenance !== null ? { predicateType: str(x.provenance.predicateType) } : null } : null);
const stated = (x: any): TrustedPublisher | null => (typeof x === 'object' && x !== null ? { id: str(x.id), oidcConfigId: str(x.oidcConfigId) } : null);

async function get(url: URL, timeoutMs: number): Promise<{ status: number; body: Uint8Array } | { problem: string }> {
  try {
    const r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(timeoutMs), headers: { accept: 'application/json' } });
    return { status: r.status, body: new Uint8Array(await r.arrayBuffer()) };
  } catch (e) { return { problem: e instanceof Error ? (e.cause instanceof Error ? e.cause.message : e.message) : String(e) }; }
}

// viewPackage: what the registry holds for a package, as it states it. Absence is only a 404; everything unclassifiable is UNKNOWN.
export async function viewPackage(input: { name: string; registry?: string; timeoutMs?: number }): Promise<Done> {
  const name = checkName(input.name);
  const base = registryOf(input.registry);
  const url = new URL(`${base.origin}/${name.split('/').join('%2f')}`);
  const got = await get(url, input.timeoutMs ?? 30_000);
  if ('problem' in got) return result('UNKNOWN', 'registry-unreachable', `the registry ${base.origin} did not answer: ${got.problem}`);
  if (got.status === 404) return result('PASS', 'package-absent', `the registry answered 404 for ${name}`, { name, registry: base.origin, exists: false });
  let doc: any;
  try { doc = JSON.parse(Buffer.from(got.body).toString('utf8')); } catch { /* handled below */ }
  if (got.status !== 200 || doc === null || typeof doc !== 'object' || typeof doc.versions !== 'object' || doc.versions === null) {
    return result('UNKNOWN', 'registry-answer-unclassified', `the registry answered ${got.status} and not a package document for ${name}`);
  }
  const time: Record<string, string> = typeof doc.time === 'object' && doc.time !== null ? doc.time : {};
  const versions: VersionView[] = Object.entries<any>(doc.versions).map(([version, v]) => ({
    version,
    integrity: typeof v?.dist?.integrity === 'string' ? v.dist.integrity : null,
    shasum: typeof v?.dist?.shasum === 'string' ? v.dist.shasum : null,
    tarball: typeof v?.dist?.tarball === 'string' ? v.dist.tarball : null,
    time: typeof time[version] === 'string' ? time[version]! : null,
    state: 'published',
    stub: typeof v?.stub === 'boolean' ? v.stub : null,
    npmUser: typeof v?._npmUser?.name === 'string' ? v._npmUser.name : null,
    trustedPublisher: stated(v?._npmUser?.trustedPublisher),
    approver: v?._npmUser?.approver ?? null,
    attestations: statedAttestations(v?.dist?.attestations),
  }));
  const detail: PackageView = { name, registry: base.origin, exists: true, distTags: typeof doc['dist-tags'] === 'object' && doc['dist-tags'] !== null ? doc['dist-tags'] : {}, time, versions, stagedVersions: null };
  return { outcome: 'PASS', diagnostics: [], detail };
}

// observeProvenance (REQ22): what the registry says about where a published version came from, bound to the artifact the caller holds.
// HOSTS reads the attestation document the version states and reports each attestation exactly as its statement states it. It ships no verifier and no cryptography: the caller injects `verifier`, HOSTS applies it to the very bundle it parsed and builds the result from the statement the verifier returned. What publisher is acceptable is the caller's.
export type ProvenanceVerifier = (bundle: unknown) => Promise<{ verified: boolean; statement?: unknown }> | { verified: boolean; statement?: unknown };
export type Publisher = { repository: string | null; path: string | null; ref: string | null; builder: string | null };
// What a provenance statement says about where the artifact was built from: the source address and commit it names, and the run that built it. Exactly as stated, never compared and never completed.
export type Source = { uri: string | null; commit: string | null; invocation: string | null };
export type ProvenanceSubject = { name: string | null; digest: Record<string, string> };
export type ObservedAttestation = { predicateType: string | null; subjects: ProvenanceSubject[]; bound: boolean | null; publisher: Publisher | null; source: Source | null; authentic: boolean | null; unverified: boolean };
export type Provenance = { url: string; attestations: ObservedAttestation[] };

const record = (x: unknown): Record<string, any> | null => (typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Record<string, any>) : null);
function statementOf(bundle: unknown): Record<string, any> | null {
  const payload = record(record(bundle)?.dsseEnvelope)?.payload;
  if (typeof payload !== 'string') return null;
  try { return record(JSON.parse(Buffer.from(payload, 'base64').toString('utf8'))); } catch { return null; }
}
function describeStatement(statement: Record<string, any>, hex: string): Pick<ObservedAttestation, 'predicateType' | 'subjects' | 'bound' | 'publisher' | 'source'> {
  const subjects: ProvenanceSubject[] = (Array.isArray(statement.subject) ? statement.subject : []).flatMap((s: unknown) => {
    const r = record(s);
    const digest = record(r?.digest);
    if (r === null || digest === null) return [];
    return [{ name: str(r.name), digest: Object.fromEntries(Object.entries(digest).filter(([, v]) => typeof v === 'string')) as Record<string, string> }];
  });
  const sha = subjects.filter((s) => typeof s.digest.sha512 === 'string');
  const workflow = record(record(record(statement.predicate)?.buildDefinition)?.externalParameters)?.workflow;
  const flow = record(workflow);
  const builder = record(record(record(statement.predicate)?.runDetails)?.builder)?.id;
  const resolved = record(record(statement.predicate)?.buildDefinition)?.resolvedDependencies;
  const dependencies = (Array.isArray(resolved) ? resolved : []).map(record).filter((r): r is Record<string, any> => r !== null);
  const built = dependencies.find((r) => typeof record(r.digest)?.gitCommit === 'string') ?? dependencies[0] ?? null;
  const invocation = record(record(record(statement.predicate)?.runDetails)?.metadata)?.invocationId;
  const source: Source | null = built === null && typeof invocation !== 'string' ? null : { uri: str(built?.uri), commit: str(record(built?.digest)?.gitCommit), invocation: str(invocation) };
  return {
    predicateType: str(statement.predicateType),
    subjects,
    bound: sha.length === 0 ? null : sha.some((s) => s.digest.sha512 === hex),
    publisher: flow === null && typeof builder !== 'string' ? null : { repository: str(flow?.repository), path: str(flow?.path), ref: str(flow?.ref), builder: str(builder) },
    source,
  };
}

export async function observeProvenance(input: { name: string; version: string; integrity: string; registry?: string; verifier?: ProvenanceVerifier; timeoutMs?: number }): Promise<Done> {
  const name = checkName(input.name);
  if (typeof input.version !== 'string' || input.version === '') throw new HostsError('USAGE', 'a version is required');
  if (typeof input.integrity !== 'string' || !/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(input.integrity) || Buffer.from(input.integrity.slice('sha512-'.length), 'base64').length !== 64) throw new HostsError('USAGE', 'the artifact integrity must be a sha512 SRI string of a 64-byte digest');
  if (input.verifier !== undefined && typeof input.verifier !== 'function') throw new HostsError('USAGE', 'the verifier must be a function');
  const hex = Buffer.from(input.integrity.slice('sha512-'.length), 'base64').toString('hex');
  const base = registryOf(input.registry);
  const viewed = await viewPackage({ name, registry: base.href, timeoutMs: input.timeoutMs });
  if (viewed.outcome !== 'PASS') return viewed;
  const view = viewed.detail as PackageView;
  if (!view.exists) return result('FAIL', 'package-absent', `the registry holds no package ${name}`);
  const version = view.versions.find((v) => v.version === input.version);
  if (!version) return result('FAIL', 'version-absent', `the registry holds no ${name}@${input.version}`);
  const head = { name, version: input.version, registry: base.origin, integrity: input.integrity };
  if (version.attestations === null || version.attestations.url === null) return result('PASS', 'provenance-not-stated', `${name}@${input.version} states no attestations`, { ...head, provenance: null });
  let address: URL;
  try { address = new URL(version.attestations.url); } catch { return result('UNKNOWN', 'attestations-address-invalid', `the attestations address ${version.attestations.url} is not an address`, { ...head, provenance: null }); }
  if (address.origin !== base.origin) return result('UNKNOWN', 'attestations-other-origin', `the attestations are at ${address.origin}, not at the registry ${base.origin}; they were not fetched`, { ...head, provenance: null });
  const got = await get(address, input.timeoutMs ?? 30_000);
  if ('problem' in got) return result('UNKNOWN', 'registry-unreachable', `the attestations could not be fetched: ${got.problem}`, { ...head, provenance: null });
  let doc: Record<string, any> | null = null;
  try { doc = record(JSON.parse(Buffer.from(got.body).toString('utf8'))); } catch { /* handled below */ }
  const entries: unknown[] | null = got.status === 200 && doc !== null && Array.isArray(doc.attestations) ? doc.attestations : null;
  if (entries === null || entries.length === 0) return result('UNKNOWN', 'attestations-unclassified', `the registry answered ${got.status} and not an attestation document for ${name}@${input.version}`, { ...head, provenance: null });
  const observed: ObservedAttestation[] = [];
  const diagnostics: Done['diagnostics'] = [];
  for (const entry of entries) {
    const bundle = record(entry)?.bundle;
    const statement = statementOf(bundle);
    // An unreadable attestation is missing evidence: it is reported, and it never hides what another attestation established (a rejection stays a FAIL, in any order).
    if (statement === null) {
      diagnostics.push({ code: 'attestation-unreadable', message: `an attestation of ${name}@${input.version} carries no readable statement` });
      observed.push({ predicateType: str(record(entry)?.predicateType), subjects: [], bound: null, publisher: null, source: null, authentic: null, unverified: true });
      continue;
    }
    let authentic: boolean | null = null;
    let reported = statement;
    if (input.verifier !== undefined) {
      try {
        const verdict = await input.verifier(bundle);
        if (verdict?.verified === true && isDeepStrictEqual(verdict.statement, statement)) { authentic = true; reported = record(verdict.statement)!; }
        else authentic = false;
      } catch (e) { authentic = null; diagnostics.push({ code: 'verifier-could-not-run', message: `the verifier could not run: ${e instanceof Error ? e.message : String(e)}` }); }
    }
    observed.push({ ...describeStatement(reported, hex), authentic, unverified: authentic !== true });
  }
  const detail = { ...head, provenance: { url: address.href, attestations: observed } as Provenance };
  if (observed.some((a) => a.authentic === false)) return { outcome: 'FAIL', diagnostics: [...diagnostics, { code: 'provenance-not-authentic', message: 'the verifier rejected an attestation, or returned a statement other than the one the bundle carries' }], detail };
  if (observed.some((a) => a.authentic === null)) return { outcome: 'UNKNOWN', diagnostics: [...diagnostics, { code: 'authenticity-not-established', message: input.verifier === undefined ? 'no verifier was given, so the authenticity of the attestations is not established' : 'the verifier could not establish the authenticity of every attestation' }], detail };
  return { outcome: 'PASS', diagnostics: [], detail };
}

// fetchTarball: the published tarball, hashed here from the bytes received. The file is written only when the digest agrees with every digest stated.
export async function fetchTarball(input: { name: string; version: string; file: string; registry?: string; expectedIntegrity?: string; timeoutMs?: number }): Promise<Done> {
  const name = checkName(input.name);
  if (typeof input.version !== 'string' || input.version === '') throw new HostsError('USAGE', 'a version is required');
  if (typeof input.file !== 'string' || input.file === '') throw new HostsError('USAGE', 'a file is required');
  if (!existsSync(dirname(input.file)) || !statSync(dirname(input.file)).isDirectory()) throw new HostsError('USAGE', `the folder of ${input.file} does not exist`);
  const base = registryOf(input.registry);
  const viewed = await viewPackage({ name, registry: base.href, timeoutMs: input.timeoutMs });
  if (viewed.outcome !== 'PASS') return viewed;
  const view = viewed.detail as PackageView | { exists: false };
  if (!view.exists) return result('FAIL', 'package-absent', `the registry holds no package ${name}`);
  const version = view.versions.find((v) => v.version === input.version);
  if (!version) return result('FAIL', 'version-absent', `the registry holds no ${name}@${input.version}`);
  if (version.tarball === null) return result('UNKNOWN', 'tarball-address-missing', `the registry states no tarball address for ${name}@${input.version}`);
  let tarball: URL;
  try { tarball = new URL(version.tarball); } catch { return result('UNKNOWN', 'tarball-address-invalid', `the tarball address ${version.tarball} is not an address`); }
  if (tarball.origin !== base.origin) return result('UNKNOWN', 'tarball-other-origin', `the tarball is at ${tarball.origin}, not at the registry ${base.origin}; it was not fetched`);
  const got = await get(tarball, input.timeoutMs ?? 120_000);
  if ('problem' in got) return result('UNKNOWN', 'registry-unreachable', `the tarball could not be fetched: ${got.problem}`);
  if (got.status !== 200) return result('UNKNOWN', 'registry-answer-unclassified', `the registry answered ${got.status} for the tarball`);
  const integrity = sha512(got.body);
  const shasum = createHash('sha1').update(got.body).digest('hex');
  const detail: Record<string, unknown> = { name, version: input.version, file: input.file, integrity, shasum, statedIntegrity: version.integrity, statedShasum: version.shasum, expectedIntegrity: input.expectedIntegrity ?? null, bytes: got.body.length };
  const diagnostics: Done['diagnostics'] = [];
  // Every digest the registry states is checked, not only one: the sha512 integrity and the sha1 shasum. When it states neither, nothing could be compared.
  if (version.integrity !== null && version.integrity !== integrity) diagnostics.push({ code: 'integrity-mismatch', message: `the registry states ${version.integrity}, the bytes received hash to ${integrity}` });
  if (version.shasum !== null && version.shasum !== shasum) diagnostics.push({ code: 'shasum-mismatch', message: `the registry states shasum ${version.shasum}, the bytes received hash to ${shasum}` });
  if (version.integrity === null && version.shasum === null) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'integrity-not-stated', message: 'the registry states no digest for this version, so nothing could be compared' }], detail };
  if (input.expectedIntegrity !== undefined && input.expectedIntegrity !== integrity) diagnostics.push({ code: 'expected-integrity-mismatch', message: `the caller expects ${input.expectedIntegrity}, the bytes received hash to ${integrity}` });
  if (diagnostics.length > 0) return { outcome: 'FAIL', diagnostics, detail };
  const partial = `${input.file}.${process.pid}.partial`;
  try { writeFileSync(partial, got.body); renameSync(partial, input.file); } catch (e) { rmSync(partial, { force: true }); throw e; }
  return { outcome: 'PASS', diagnostics: [], detail };
}

// The npm program. A caller (or a Case) may name another program; otherwise npm is run by its JavaScript entry with the Node that is running, never through a shell.
export type Npm = { program: string; args?: string[] };
type Launch = { program: string; args: string[] };
function locateNpm(npm: Npm | undefined): Launch | undefined {
  if (npm) return { program: npm.program, args: npm.args ?? [] };
  const fromEnv = process.env.npm_execpath;
  const candidates = [
    ...(fromEnv && /npm-cli\.js$/.test(fromEnv) ? [fromEnv] : []),
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ];
  const entry = candidates.find((c) => existsSync(c));
  return entry ? { program: process.execPath, args: [entry] } : undefined;
}

type Ran = { started: boolean; exitCode?: number; stdout: string; stderr: string; reason?: string };
function runProgram(launch: Launch, args: string[], options: { cwd?: string; env?: Record<string, string> }): Promise<Ran> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let started = false;
    const child = spawn(launch.program, [...launch.args, ...args], { cwd: options.cwd, shell: false, env: { ...process.env, ...options.env }, stdio: ['ignore', 'pipe', 'pipe'] });
    child.on('spawn', () => { started = true; });
    child.stdout.on('data', (c) => (stdout += c));
    child.stderr.on('data', (c) => (stderr += c));
    child.on('error', (e: NodeJS.ErrnoException) => { if (!started) resolve({ started, stdout, stderr, reason: e.code === 'ENOENT' ? `${launch.program} was not found` : `${launch.program} could not start (${e.code ?? e.message})` }); });
    child.on('close', (code) => { if (started) resolve({ started, exitCode: code ?? undefined, stdout, stderr }); });
  });
}
const notFound = (): Done => result('UNKNOWN', 'npm-not-found', 'the npm program could not be located next to the running Node');

// npmPack: pack a folder into a tarball offline, lifecycle scripts ignored. HOSTS hashes the file and checks npm's figure against its own.
export async function npmPack(input: { folder: string; destination: string; npm?: Npm; env?: Record<string, string> }): Promise<Done> {
  if (!existsSync(join(String(input.folder), 'package.json'))) throw new HostsError('USAGE', `${String(input.folder)} holds no package.json`);
  if (typeof input.destination !== 'string' || !existsSync(input.destination) || !statSync(input.destination).isDirectory()) throw new HostsError('USAGE', `the destination ${String(input.destination)} is not a folder`);
  // Observed on npm 10.9.9: `npm pack --ignore-scripts` still runs the folder's own `prepare` script. HOSTS promises that no script runs, so a folder that has one is refused before npm is started.
  let scripts: Record<string, unknown> = {};
  try { scripts = JSON.parse(readFileSync(join(input.folder, 'package.json'), 'utf8')).scripts ?? {}; } catch { return result('UNKNOWN', 'manifest-unreadable', `${join(input.folder, 'package.json')} is not readable JSON`); }
  if (typeof scripts.prepare === 'string') return result('FAIL', 'lifecycle-script-present', 'the package has a prepare script, which npm pack runs even with scripts ignored on some npm versions; nothing was packed');
  const launch = locateNpm(input.npm);
  if (!launch) return notFound();
  const ran = await runProgram(launch, ['pack', '.', '--ignore-scripts', '--offline', '--json', '--pack-destination', input.destination], { cwd: input.folder, env: input.env });
  if (!ran.started) return result('UNKNOWN', 'npm-not-started', ran.reason ?? 'npm did not start');
  if (ran.exitCode !== 0) return { outcome: 'FAIL', diagnostics: [{ code: 'npm-refused', message: `npm pack exited ${ran.exitCode}` }], detail: { exitCode: ran.exitCode, stdout: ran.stdout, stderr: ran.stderr } };
  let packed: any;
  try { packed = JSON.parse(ran.stdout)[0]; } catch { /* handled below */ }
  if (!packed || typeof packed.filename !== 'string' || typeof packed.integrity !== 'string') return result('UNKNOWN', 'npm-answer-unclassified', 'npm pack did not report a file name and an integrity');
  const file = join(input.destination, packed.filename.replace(/^.*[\\/]/, ''));
  if (!existsSync(file)) return result('UNKNOWN', 'packed-file-missing', `npm reported ${packed.filename} but ${file} does not exist`);
  const computed = sha512(readFileSync(file));
  const detail = { fileName: packed.filename, file, integrity: packed.integrity, computedIntegrity: computed, size: packed.size ?? null };
  if (computed !== packed.integrity) return { outcome: 'FAIL', diagnostics: [{ code: 'pack-integrity-mismatch', message: `npm reports ${packed.integrity}, the file hashes to ${computed}` }], detail };
  return { outcome: 'PASS', diagnostics: [], detail };
}

const STAGE_FROM = [11, 15, 0];
const atLeast = (version: string, floor: number[]): boolean => {
  const have = version.trim().split('.').map((p) => Number.parseInt(p, 10));
  for (let i = 0; i < floor.length; i++) { if ((have[i] ?? 0) !== floor[i]) return (have[i] ?? 0) > floor[i]!; }
  return true;
};

// stagePublish: stage exactly the given file under the dist-tag the caller names. There is no default tag and no direct publish.
// The result is structured on success and on refusal: the stage id npm printed (null when none), the package name and version from the tarball's own package.json, the tag, the sha512 HOSTS computed from the file, the npm version, the exit code and the raw output.
const STAGE_ID = /staged with id ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
export type StageResult = { npmVersion: string; file: string; tag: string; name: string; version: string; fileIntegrity: string; stageId: string | null; exitCode: number | null; stdout: string; stderr: string };
export async function stagePublish(input: { file: string; tag: string; registry?: string; cwd?: string; npm?: Npm; env?: Record<string, string> }): Promise<Done> {
  if (typeof input.tag !== 'string' || input.tag.trim() === '' || /\s/.test(input.tag)) throw new HostsError('TAG_REQUIRED', 'a dist-tag is required, and HOSTS has no default');
  if (typeof input.file !== 'string' || !existsSync(input.file) || !statSync(input.file).isFile()) throw new HostsError('USAGE', `${String(input.file)} is not a file`);
  const registry = input.registry === undefined ? undefined : registryOf(input.registry).href.replace(/\/$/, '');
  // The name and version are the tarball's own, read before npm runs: a file HOSTS cannot read as a package is not staged.
  const manifest = readArchiveFile(input.file, 'package/package.json');
  let name: unknown; let version: unknown;
  try { ({ name, version } = JSON.parse(manifest?.toString('utf8') ?? '')); } catch { /* reported below */ }
  if (typeof name !== 'string' || typeof version !== 'string') return result('UNKNOWN', 'tarball-unreadable', `${input.file} is not a package tarball HOSTS can read (no package/package.json with a name and a version); nothing was staged`);
  const fileIntegrity = sha512(readFileSync(input.file));
  const launch = locateNpm(input.npm);
  if (!launch) return notFound();
  const cwd = input.cwd ?? dirname(input.file);
  const asked = await runProgram(launch, ['--version'], { cwd, env: input.env });
  if (!asked.started) return result('UNKNOWN', 'npm-not-started', asked.reason ?? 'npm did not start');
  const npmVersion = asked.stdout.trim();
  if (asked.exitCode !== 0 || !/^\d+\.\d+\.\d+/.test(npmVersion)) return result('UNKNOWN', 'npm-version-unknown', 'npm did not report its version, so staging was not attempted');
  if (!atLeast(npmVersion, STAGE_FROM)) return result('UNKNOWN', 'npm-too-old', `npm ${npmVersion} cannot stage; npm ${STAGE_FROM.join('.')} or newer can`, { npmVersion });
  const args = ['stage', 'publish', input.file, '--tag', input.tag, ...(registry ? ['--registry', registry] : [])];
  const ran = await runProgram(launch, args, { cwd, env: input.env });
  if (!ran.started) return result('UNKNOWN', 'npm-not-started', ran.reason ?? 'npm did not start');
  const stageId = STAGE_ID.exec(`${ran.stdout}\n${ran.stderr}`)?.[1] ?? null;
  const detail: StageResult = { npmVersion, file: input.file, tag: input.tag, name, version, fileIntegrity, stageId: ran.exitCode === 0 ? stageId : null, exitCode: ran.exitCode ?? null, stdout: ran.stdout, stderr: ran.stderr };
  if (ran.exitCode !== 0) return { outcome: 'FAIL', diagnostics: [{ code: 'npm-refused', message: `npm stage publish exited ${ran.exitCode}` }], detail };
  if (stageId === null) return { outcome: 'UNKNOWN', diagnostics: [{ code: 'stage-id-unrecognised', message: 'npm exited 0 but printed no stage id HOSTS can read; the raw output is kept' }], detail };
  return { outcome: 'PASS', diagnostics: [], detail };
}
