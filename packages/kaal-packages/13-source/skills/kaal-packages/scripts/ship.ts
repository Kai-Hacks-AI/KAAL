import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fetchTarball, observeProvenance, stagePublish, viewPackage, type Npm, type ObservedAttestation, type PackageView, type ProvenanceVerifier } from '@kaihacksai/kaal-hosts';
import { correspond, EXPECTED, meaningful, undeclared, type Part } from './publisher.ts';
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';
import { digest, type Manifest, type Outcome } from './content.ts';
import { releaseGate } from './release-gate.ts';

const OPTIONS = ['--registry', '--receipt', '--destination', '--dist-tag', '--authorization', '--policy', '--protection', '--expect', '--channel', '--observation', '--repository', '--remote', '--tag-protection'];
const REPEATED = ['observation'];

type Options = Record<string, any>;

function options(args: string[]): Options {
  const found: Options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!OPTIONS.includes(args[i]) || args[i + 1] === undefined) throw new Error(`Unrecognized argument: ${args[i]}`);
    const name = args[i].slice(2);
    if (REPEATED.includes(name)) (found[name] ??= []).push(args[i + 1]);
    else found[name] = args[i + 1];
  }
  return found;
}

// A refusal is a finding about the delivery, not a failure of the command. SHARES gives the statuses: an established
// negative (a missing or mismatched authorization, a failed protection) is FAIL, evidence that cannot be obtained is
// UNKNOWN, and anything that stops the command from judging at all (usage, consumer configuration) is ERROR.
class Refusal extends Error {
  outcome: string;
  constructor(message: string, outcome: string) {
    super(message);
    this.outcome = outcome;
  }
}

function readJson(path: string, what: string, outcome?: string): Manifest {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    const message = `The ${what} is missing or unreadable`;
    throw outcome ? new Refusal(message, outcome) : new Error(message);
  }
}

// The Pack receipt is the only description of the artifact. Ship and Confirm never repack.
function readReceipt(path: string): Manifest {
  let receipt = readJson(resolve(path), 'Pack receipt');
  // Pack prints its receipt as the report of the common result; a caller that kept that output hands it over as it is.
  if (receipt.schema === 'kaal-shares/result@1' && receipt.detail?.report && typeof receipt.detail.report === 'object') receipt = receipt.detail.report;
  for (const field of ['name', 'version', 'tarball', 'tarballIntegrity']) {
    if (typeof receipt[field] !== 'string' || !receipt[field]) throw new Error(`The Pack receipt has no ${field}`);
  }
  return receipt;
}


// The command contract belongs to SHARES: statuses, exit codes and the result envelope come from its library. Ship and
// Confirm keep their own report in the envelope's detail and decide nothing about the contract.
async function run(fn: () => Promise<Outcome> | Outcome): Promise<number> {
  let result;
  try {
    const { outcome, detail } = await fn();
    result = createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', outcome, detail });
  } catch (caught) {
    const error = caught as Error;
    console.error(`KAAL PACKAGES: ${error.message}`);
    result = error instanceof Refusal
      ? createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', outcome: error.outcome, detail: { refused: error.message } })
      : createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'COMMAND_ERROR', message: error.message }] });
  }
  console.log(serialize(result));
  return exitCodeOf(result);
}

// The library entries return the outcome, and take the npm program as HOSTS' stagePublish does, so a Case can pass a double.
// The command entries wrap them in the SHARES result and answer an exit code. A refusal is an outcome; anything that stops
// the command from judging is thrown.
type Extra = { npm?: Npm; verifier?: ProvenanceVerifier };
export const ship = (receiptPath: string, args: string[], extra: Extra = {}): Promise<Outcome> => settled(() => deliver(receiptPath, args, extra));
export const confirm = (receiptPath: string, args: string[], extra: Extra = {}): Promise<Outcome> => settled(() => verify(receiptPath, args, extra));
export const shipCommand = (receiptPath: string, args: string[]) => run(() => deliver(receiptPath, args, {}));
export const confirmCommand = (receiptPath: string, args: string[]) => run(() => verify(receiptPath, args, {}));
export { run, Refusal, readReceipt, readJson };

async function settled(fn: () => Promise<Outcome>): Promise<Outcome> {
  try {
    return await fn();
  } catch (caught) {
    if (caught instanceof Refusal) return { outcome: caught.outcome, detail: { refused: caught.message } };
    throw caught;
  }
}

async function deliver(receiptPath: string, args: string[], extra: Extra): Promise<Outcome> {
  const given = options(args);
  const { 'dist-tag': distTag, authorization: authorizationPath, registry } = given;
  // A delivery goes to a registry (--registry, through HOSTS) or to a local destination (--destination), never both.
  if (registry !== undefined && given.destination !== undefined) throw new Error('Ship delivers to a registry (--registry) or to a local destination (--destination), not both');
  const destination: string | undefined = registry ?? given.destination;
  if (!destination || !distTag) throw new Error('Ship requires --registry or --destination, and --dist-tag');
  if (given.receipt !== undefined && registry === undefined) throw new Error('--receipt records a delivery to a registry and goes with --registry');
  const receipt = readReceipt(receiptPath);
  if (!authorizationPath) throw new Refusal('Ship requires an authorization binding the package, destination and dist-tag', 'FAIL');
  const authorization = readJson(resolve(authorizationPath), 'authorization', 'FAIL');
  const expected: Manifest = {
    name: receipt.name,
    version: receipt.version,
    integrity: receipt.tarballIntegrity,
    destination: registry ?? resolve(destination),
    distTag,
  };
  const mismatched = ['name', 'version', 'integrity', 'destination', 'distTag'].filter(field =>
    (field === 'destination' && typeof authorization[field] === 'string' && registry === undefined ? resolve(authorization[field]) : authorization[field]) !== expected[field]);
  if (mismatched.length) {
    throw new Refusal(`The authorization does not match the Pack receipt and the requested delivery: ${mismatched.map(field => (field === 'distTag' ? 'dist-tag' : field)).join(', ')}`, 'FAIL');
  }
  // A release staged on a registry declares the publisher it expects (REQ37), before npm is asked.
  if (registry !== undefined) {
    const missing = undeclared(authorization.trustedPublisher);
    if (missing.length) throw new Refusal(`The authorization does not declare the publisher a staged release expects: ${missing.join('; ')}`, 'FAIL');
  }
  // REQ34: the release tag stands for the authorized artifact and is protected, before any destination is asked.
  const gate = await releaseGate(receipt, authorization, { repository: given.repository, remote: given.remote, tagProtection: given['tag-protection'] });
  if (gate.outcome !== 'PASS') throw new Refusal(String(gate.detail?.report), gate.outcome);
  // The consumer policy names where, how and under which protections the delivery happens. The protection evidence shows
  // the destination meets each of them. Ship checks both and produces neither.
  if (!given.policy) throw new Error('Ship requires the consumer policy of the delivery');
  const policy = readJson(resolve(given.policy), 'policy');
  if (typeof policy.destination !== 'string' || (registry === undefined ? resolve(policy.destination) : policy.destination) !== expected.destination) {
    throw new Refusal('The policy does not name the requested destination', 'FAIL');
  }
  if (!['local', 'npmjs'].includes(policy.mechanism)) throw new Error(`The delivery mechanism ${JSON.stringify(policy.mechanism)} of the policy is not supported here: this Ship delivers locally or stages on npmjs`);
  if ((policy.mechanism === 'npmjs') !== (registry !== undefined)) throw new Error(`The policy mechanism ${policy.mechanism} does not go with ${registry !== undefined ? '--registry' : '--destination'}`);
  if (policy.mechanism === 'npmjs' && policy.release !== 'staged') throw new Error('An npmjs delivery is staged and approved by the Owner on npmjs: there is no direct publish');
  if (!['staged', 'immediate'].includes(policy.release)) throw new Error('The policy does not say whether the destination releases staged or immediate: the consumer decides');
  const required = Array.isArray(policy.protections) ? policy.protections : [];
  if (!required.length) throw new Error('The policy names no required protection');
  if (!given.protection) throw new Refusal('Ship requires the evidence of the protections the policy names', 'UNKNOWN');
  const evidence = readJson(resolve(given.protection), 'protection evidence', 'UNKNOWN');
  const protectedHere = typeof evidence.destination === 'string' && (registry === undefined ? resolve(evidence.destination) : evidence.destination) === expected.destination &&
    evidence.verified === true && required.every(protection => protection === evidence.protection);
  if (!protectedHere) throw new Refusal('The protection evidence does not show the required protection verified for this destination', 'FAIL');
  if (!existsSync(receipt.tarball)) throw new Refusal('The Pack artifact named by the receipt is missing: integrity cannot be verified', 'UNKNOWN');
  const bytes = readFileSync(receipt.tarball);
  if (await digest(bytes) !== receipt.tarballIntegrity) throw new Refusal('The Pack artifact differs from the receipt: integrity does not match', 'FAIL');
  if (registry !== undefined) return stage(receipt, authorization, { authorizationPath, registry, distTag, bytes, policy, receiptFile: given.receipt, npm: extra.npm });
  if (!existsSync(destination) || !statSync(destination).isDirectory()) throw new Error('The destination is not a directory');
  // Ship delivers. Whether the destination holds the package in staging or makes it available at once is the consumer's
  // decision, declared in its policy. The destination governs any approval; no command here gives one.
  const artifact = join(destination, basename(receipt.tarball));
  const staging = join(destination, 'staging');
  const staged = join(staging, basename(receipt.tarball));
  if (existsSync(artifact) || existsSync(staged)) throw new Refusal(`The destination already has ${basename(receipt.tarball)}: a delivered or staged version is never overwritten`, 'FAIL');
  const target = policy.release === 'staged' ? staging : destination;
  mkdirSync(target, { recursive: true });
  const partial = join(target, `.${basename(receipt.tarball)}.partial`);
  writeFileSync(partial, bytes);
  renameSync(partial, join(target, basename(receipt.tarball)));
  if (policy.release === 'staged') {
    writeFileSync(join(staging, 'staged.json'), JSON.stringify({ name: receipt.name, version: receipt.version, tarball: basename(receipt.tarball), integrity: receipt.tarballIntegrity, distTag }, null, 2) + '\n');
  } else {
    const tagsPath = join(destination, 'dist-tags.json');
    const tags = existsSync(tagsPath) ? readJson(tagsPath, 'destination dist-tags') : {};
    writeFileSync(tagsPath, JSON.stringify({ ...tags, [distTag]: receipt.version }, null, 2) + '\n');
  }
  return { outcome: 'PASS', detail: { delivered: basename(receipt.tarball), release: policy.release, name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, distTag } };
}


// Staging on npmjs through HOSTS. HOSTS stages exactly the file it is given and answers what npm answered; Ship judges
// nothing of npm. The Ship receipt is written as soon as npm has answered, before anything else, and never overwritten.
async function stage(receipt: Manifest, authorization: Manifest, input: { authorizationPath: string; registry: string; distTag: string; bytes: Buffer; policy: Manifest; receiptFile?: string; npm?: Npm }): Promise<Outcome> {
  const { registry, distTag, receiptFile } = input;
  const receiptPath = receiptFile === undefined ? undefined : resolve(receiptFile);
  if (receiptPath !== undefined && existsSync(receiptPath)) {
    throw new Error(`The Ship receipt ${basename(receiptPath)} already exists: a receipt is never overwritten`);
  }
  const shipIntegrity = await digest(input.bytes);
  const done = await stagePublish({ file: receipt.tarball, tag: distTag, registry, ...(input.npm && { npm: input.npm }) });
  const answer = (done.detail ?? {}) as Partial<Record<string, any>>;
  const npm = {
    outcome: done.outcome,
    npmVersion: answer.npmVersion ?? null,
    exitCode: answer.exitCode ?? null,
    tag: answer.tag ?? distTag,
    stageId: answer.stageId ?? null,
    stdout: answer.stdout ?? '',
    stderr: answer.stderr ?? '',
  };
  // npm answered when it ran the stage command and ended: a refusal is as much evidence as an acceptance.
  if (receiptPath !== undefined && npm.exitCode !== null) {
    const written: Manifest = {
      name: receipt.name,
      version: receipt.version,
      tarball: basename(receipt.tarball),
      tarballIntegrity: receipt.tarballIntegrity,
      shipIntegrity,
      identity: receipt.identity,
      registry,
      distTag,
      authorization: {
        digest: await digest(readFileSync(resolve(input.authorizationPath))),
        ...(typeof authorization.sourceRevision === 'string' && { sourceRevision: authorization.sourceRevision }),
        firstPublication: authorization.firstPublication === true,
      },
      npm,
    };
    mkdirSync(dirname(receiptPath), { recursive: true });
    writeFileSync(receiptPath, JSON.stringify(written, null, 2) + '\n', { flag: 'wx' });
  }
  const report = done.outcome === 'PASS'
    ? `staged ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) for ${distTag} with stage id ${npm.stageId}; the Owner approves it on npmjs`
    : `${done.outcome}: ${done.diagnostics.map(diagnostic => diagnostic.message).join('; ') || 'npm did not stage the package'}`;
  return { outcome: done.outcome, detail: { report, name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, registry, distTag, stageId: npm.stageId, ...(receiptPath !== undefined && npm.exitCode !== null && { receipt: receiptPath }), diagnostics: done.diagnostics } };
}

async function verify(receiptPath: string, args: string[], extra: Extra): Promise<Outcome> {
  // The observation options select the verification of destination observations, even with no observation at all: the
  // result is then UNKNOWN for every expected destination and never the local verification of a destination directory.
  const given = options(args);
  if (given.registry !== undefined) {
    if (['destination', 'policy', 'channel', 'observation'].some(name => given[name] !== undefined)) throw new Error('Confirm verifies one of a registry (--registry), a local destination (--destination) or observations, not several');
    return verifyRegistry(receiptPath, readReceipt(receiptPath), given, extra);
  }
  if (['observation', 'policy', 'channel'].some(name => given[name] !== undefined)) {
    if (['destination', 'dist-tag'].some(name => given[name] !== undefined)) throw new Error('Confirm verifies either a local destination (--destination, --dist-tag) or observations (--policy, --observation, --channel), not both');
    return verifyObservations(readReceipt(receiptPath), { ...given, observation: given.observation ?? [] });
  }
  const { destination, 'dist-tag': distTag, expect = 'published' } = options(args);
  if (!['published', 'staged'].includes(expect)) throw new Error('--expect is published or staged');
  if (!destination || !distTag) throw new Error('Confirm requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!existsSync(destination) || !statSync(destination).isDirectory()) {
    return { outcome: 'UNKNOWN', detail: { report: 'UNKNOWN: the destination cannot be read' } };
  }
  const discrepancies: string[] = [];
  const artifact = join(destination, basename(receipt.tarball));
  const stagedArtifact = join(destination, 'staging', basename(receipt.tarball));
  if (expect === 'staged') {
    // The staged record belongs to the destination. Confirm reads what it holds and never echoes the requested channel.
    if (!existsSync(stagedArtifact)) {
      return unconfirmed([`version: the destination does not hold ${receipt.name}@${receipt.version} in staging`]);
    }
    if (await digest(readFileSync(stagedArtifact)) !== receipt.tarballIntegrity) {
      return unconfirmed(['integrity: the staged artifact differs from the Pack receipt']);
    }
    let record: Manifest;
    try {
      record = JSON.parse(readFileSync(join(destination, 'staging', 'staged.json'), 'utf8'));
    } catch {
      return { outcome: 'UNKNOWN', detail: { report: 'UNKNOWN: the staged record of the destination cannot be read' } };
    }
    const staged: string[] = [];
    if (record.name !== receipt.name || record.version !== receipt.version) staged.push(`version: the staged record names ${record.name}@${record.version}, the receipt says ${receipt.name}@${receipt.version}`);
    if (record.integrity !== receipt.tarballIntegrity) staged.push('integrity: the staged record differs from the Pack receipt');
    if (record.distTag !== distTag) staged.push(`dist-tag: staged for ${record.distTag === undefined ? 'no dist-tag' : record.distTag}, the receipt delivery says ${distTag}`);
    if (staged.length) return unconfirmed(staged);
    return confirmed(`confirmed ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) staged for ${record.distTag}`);
  }
  if (!existsSync(artifact) && existsSync(stagedArtifact)) {
    // A known staged state when publication is expected is a finding about the destination, not unobservable state.
    return unconfirmed([`publication: ${receipt.name}@${receipt.version} is staged and not published`]);
  }
  if (!existsSync(artifact)) {
    discrepancies.push(`version: the destination does not hold ${receipt.name}@${receipt.version}`);
  } else if (await digest(readFileSync(artifact)) !== receipt.tarballIntegrity) {
    discrepancies.push('integrity: the delivered artifact differs from the Pack receipt');
  }
  const tagsPath = join(destination, 'dist-tags.json');
  let tags: Manifest | undefined;
  try {
    tags = JSON.parse(readFileSync(tagsPath, 'utf8'));
    if (!tags || typeof tags !== 'object' || Array.isArray(tags)) tags = undefined;
  } catch {
    tags = undefined;
  }
  // An unreadable dist-tag record is unavailable evidence. Only a readable record that lacks the tag or points elsewhere
  // is an observed discrepancy.
  if (tags && tags[distTag] !== receipt.version) {
    discrepancies.push(`dist-tag: ${distTag} ${tags[distTag] === undefined ? 'is not set' : `points at ${tags[distTag]}`}, the receipt says ${receipt.version}`);
  }
  if (discrepancies.length) {
    return unconfirmed(discrepancies);
  }
  if (!tags) {
    return { outcome: 'UNKNOWN', detail: { report: 'UNKNOWN: the dist-tag record of the destination cannot be read' } };
  }
  return confirmed(`confirmed ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) at ${distTag}`);
}


// Confirm of a registry reads what npmjs holds through HOSTS and compares it with the receipt. It only reads. The staging
// queue is not public, so a staged expectation is always UNKNOWN. A published version's identities (the user that
// published it and, inside it, the trusted publisher and the approver) must agree with what the authorization declares:
// presence alone is not agreement, and what is not observable, or not declared, is UNKNOWN.
const IDENTITIES = ['npmUser', 'trustedPublisher', 'approver'] as const;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

async function verifyRegistry(receiptPath: string, receipt: Manifest, given: Options, extra: Extra): Promise<Outcome> {
  const { registry, 'dist-tag': distTag, expect = 'published' } = given;
  if (!['published', 'staged'].includes(expect)) throw new Error('--expect is published or staged');
  if (!distTag) throw new Error('Confirm requires --dist-tag');
  const authorization = given.authorization === undefined ? undefined : readJson(resolve(given.authorization), 'authorization');
  const trace: Manifest = { receiptDigest: await digest(readFileSync(resolve(receiptPath))) };
  if (given.authorization !== undefined) trace.authorizationDigest = await digest(readFileSync(resolve(given.authorization)));
  // The Ship receipt binds the authorization, the staging and the artifact. The Pack receipt describes the artifact only.
  const kind = typeof receipt.shipIntegrity === 'string' && receipt.npm && typeof receipt.npm === 'object' ? 'ship' : 'pack';
  // A first publication made by hand has no Ship receipt and never will. The authorization's declaration is the Owner's, not
  // independent proof of a first publication nor retroactive proof of an earlier authorization: Confirm marks it and claims no staging.
  const manual = kind === 'pack' && authorization?.firstPublication === true;
  let publisher: Part[] | undefined;
  const outcome = (result: string, report: string, more: Manifest = {}): Outcome => ({ outcome: result, detail: { report: manual ? `${report}\nmanual publication: no Ship evidence; the declared firstPublication is the Owner's declaration, not independent proof, and no staging is claimed` : report, trace, receiptKind: kind, ...(manual && { manualPublication: true }), ...(publisher && { publisher }), ...more } });
  const found: string[] = [];
  const unknown: string[] = [];
  if (kind === 'ship' && receipt.shipIntegrity !== receipt.tarballIntegrity) found.push('integrity: the Ship receipt records another digest of the tarball than the packed one');
  // A Ship receipt names the authorization it was staged under. Without it, nothing binds the release to a declaration, and the publisher a
  // staged release must declare cannot be compared (REQ37): never PASS.
  if (kind === 'ship' && !authorization) unknown.push('authorization: the Ship receipt names the authorization it was staged under and none is given, so the declaration cannot be bound and the publisher it declares cannot be compared');
  if (kind === 'pack' && authorization && !manual) unknown.push('receipt: an authorization is given and the receipt is a Pack receipt; only the Ship receipt shows that Ship acted under that authorization, so the chain from authorization through staging to publication cannot be established');
  // The receipt and the authorization must agree with each other, whatever the registry holds.
  if (authorization) {
    const bound = { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity };
    for (const [field, value] of Object.entries(bound)) if (authorization[field] !== value) found.push(`${field}: the authorization says ${authorization[field]}, the receipt says ${value}`);
    const recorded = receipt.authorization as Manifest | undefined;
    if (recorded) {
      if (recorded.digest !== trace.authorizationDigest) found.push('authorization: the receipt names another authorization than the one given');
      if (recorded.firstPublication !== (authorization.firstPublication === true)) found.push('firstPublication: the receipt and the authorization disagree');
      if (recorded.sourceRevision !== authorization.sourceRevision) found.push('sourceRevision: the receipt and the authorization disagree');
    }
  }
  if (expect === 'staged') {
    return outcome(found.length ? 'FAIL' : 'UNKNOWN', `${found.length ? 'unconfirmed' : 'UNKNOWN'}\n${[...found, 'staged: the staging queue of npmjs is not public, so a staged version cannot be observed'].join('\n')}`);
  }
  const viewed = await viewPackage({ name: receipt.name, registry });
  if (viewed.outcome !== 'PASS') {
    unknown.push(`registry: ${viewed.diagnostics.map(diagnostic => diagnostic.message).join('; ') || 'the registry cannot be read'}`);
  } else {
    const view = viewed.detail as PackageView;
    const version = view.exists ? view.versions.find(candidate => candidate.version === receipt.version) : undefined;
    if (!view.exists) found.push(`package: absent, the registry does not hold ${receipt.name}`);
    else if (!version) found.push(`version: the registry does not hold ${receipt.name}@${receipt.version}`);
    else {
      if (kind === 'ship' && receipt.npm.outcome !== 'PASS') found.push(`staging: the Ship receipt records npm's answer as ${receipt.npm.outcome}, yet the registry holds ${receipt.name}@${receipt.version}`);
      if (view.distTags[distTag] !== receipt.version) {
        found.push(`dist-tag: ${distTag} ${view.distTags[distTag] === undefined ? 'is not set' : `points at ${view.distTags[distTag]}`}, the receipt says ${receipt.version}`);
      }
      const folder = mkdtempSync(join(tmpdir(), 'kaal-confirm-'));
      try {
        const fetched = await fetchTarball({ name: receipt.name, version: receipt.version, file: join(folder, 'published.tgz'), registry, expectedIntegrity: receipt.tarballIntegrity });
        const reasons = fetched.diagnostics.map(diagnostic => diagnostic.message).join('; ');
        if (fetched.outcome === 'FAIL') found.push(`integrity: ${reasons}`);
        else if (fetched.outcome !== 'PASS') unknown.push(`integrity: ${reasons || 'the published bytes could not be fetched'}`);
      } finally {
        rmSync(folder, { recursive: true, force: true });
      }
      for (const identity of IDENTITIES) {
        // A staged release (a Ship receipt) is always compared with the publisher it must declare (REQ37), with or without an authorization.
        const declared = identity === 'trustedPublisher' && kind === 'ship' && authorization?.[identity] === undefined ? {} : authorization?.[identity];
        const shown = version[identity];
        if (identity === 'trustedPublisher' && declared !== undefined) {
          // The declaration is descriptive; the registry states identifiers (CHG30, REQ29): each part is compared by correspondence, and
          // PASS needs authentic provenance bound to the artifact whatever the declaration names, so it is always observed.
          const stated = typeof declared === 'object' && declared !== null && !Array.isArray(declared) ? declared as Record<string, unknown> : {};
          // For a staged release a part that is absent or only whitespace declares nothing: it is UNKNOWN, never compared (REQ37).
          const blank: string[] = kind === 'ship' ? EXPECTED.filter(key => meaningful(stated[key]) === null) : [];
          const wanted = blank.length ? Object.fromEntries(Object.entries(stated).filter(([key]) => !blank.includes(key))) : stated;
          const observed = await observeProvenance({ name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, registry, ...(extra.verifier !== undefined && { verifier: extra.verifier }) });
          const detail = observed.detail as { provenance?: { attestations?: ObservedAttestation[] } | null } | undefined;
          const provenance = { outcome: observed.outcome, attestations: detail?.provenance?.attestations ?? null, reason: observed.diagnostics.map(diagnostic => diagnostic.message).join('; ') || 'the version states no provenance' };
          publisher = correspond(wanted, { npmUser: typeof version.npmUser === 'string' ? version.npmUser : null, trustedPublisher: version.trustedPublisher ?? null, provenance });
          for (const key of blank) publisher.push({ part: key, declared: stated[key] ?? null, observed: null, verdict: 'UNKNOWN', reason: 'not declared: a staged release declares it as meaningful text (REQ37)' });
          if (stated !== declared && authorization?.[identity] !== undefined) publisher.unshift({ part: 'declaration', declared, observed: null, verdict: 'UNKNOWN', reason: 'the trusted publisher is not declared as a description, so it cannot be compared' });
          for (const part of publisher) {
            const line = `trustedPublisher.${part.part}: declared ${JSON.stringify(part.declared)}, observed ${JSON.stringify(part.observed)}: ${part.reason}`;
            if (part.verdict === 'FAIL') found.push(line);
            else if (part.verdict === 'UNKNOWN') unknown.push(line);
          }
          if (shown === null || shown === undefined) { if (!publisher.length) unknown.push(`${identity}: declared by the authorization and not shown by the registry`); }
          continue;
        }
        if (declared !== undefined && shown !== null && shown !== undefined) {
          if (!same(declared, shown)) found.push(`${identity}: the registry shows ${JSON.stringify(shown)}, the authorization declares ${JSON.stringify(declared)}`);
        } else if (declared !== undefined) unknown.push(`${identity}: declared by the authorization and not shown by the registry`);
        else if (shown !== null && shown !== undefined) unknown.push(`${identity}: shown by the registry and not declared by the authorization, so agreement cannot be established`);
      }
    }
  }
  if (found.length) return outcome('FAIL', `unconfirmed\n${[...found, ...unknown.map(line => `UNKNOWN: ${line}`)].join('\n')}`, { discrepancies: found });
  if (unknown.length) return outcome('UNKNOWN', `UNKNOWN\n${unknown.join('\n')}`);
  return outcome('PASS', `confirmed ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) at ${distTag} on ${registry}`);
}

const confirmed = (report: string): Outcome => ({ outcome: 'PASS', detail: { report } });
const unconfirmed = (discrepancies: string[]): Outcome => ({ outcome: 'FAIL', detail: { report: `unconfirmed\n${discrepancies.join('\n')}`, discrepancies } });

// Confirm compares the Pack receipt with what each destination holds, as the destination observations state it. It opens
// no connection: whoever can read a destination produces the observation. The destinations that must be covered come
// from the consumer policy and never from the observations, so an omitted destination cannot turn the result green.
const STATES = ['absent', 'staged', 'published'];
const nullable = (value: unknown, type: string) => value === null || typeof value === type;

function malformed(observation: Manifest): string | undefined {
  if (!observation || typeof observation !== 'object' || Array.isArray(observation)) return 'is not an observation';
  for (const field of ['destination', 'name', 'version']) {
    if (typeof observation[field] !== 'string' || !observation[field]) return `has no ${field}`;
  }
  if (!STATES.includes(observation.state)) return 'has no recognized state';
  if (!nullable(observation.integrity, 'string')) return 'has an integrity that is neither text nor null';
  if (!observation.channels || typeof observation.channels !== 'object' || Array.isArray(observation.channels)) return 'has no channels';
  if (!nullable(observation.available, 'boolean')) return 'has an availability that is neither true, false nor null';
  return undefined;
}

function destinationsOf(policyPath: string): string[] {
  const policy = readJson(resolve(policyPath), 'policy');
  const named = policy.destinations;
  if (!Array.isArray(named) || named.some(id => typeof id !== 'string' || !id)) throw new Error('The policy destinations must be a list of destination ids');
  return named;
}

function judge(receipt: Manifest, observation: Manifest, channel: string, expect: string): { label: string; found?: string[]; unknown?: string[] } {
  const label = observation.destination;
  const found: string[] = [];
  const unknown: string[] = [];
  if (observation.name !== receipt.name) return { label, unknown: [`the observation names ${observation.name}, the receipt says ${receipt.name}`] };
  if (observation.state === 'absent') return { label, found: [`version: the destination does not hold ${receipt.name}@${receipt.version}`] };
  if (observation.version !== receipt.version) return { label, found: [`version: the destination holds ${observation.version}, the receipt says ${receipt.version}`] };
  if (observation.state !== expect) {
    found.push(observation.state === 'staged' ? 'publication: the destination holds it staged and not published' : 'publication: the destination holds it published, not staged');
  }
  if (observation.integrity === null) unknown.push('the destination cannot state the bytes it holds');
  else if (observation.integrity !== receipt.tarballIntegrity) found.push('integrity: the destination holds other bytes than the Pack receipt');
  if (observation.channels[channel] !== receipt.version) {
    found.push(`channel: ${channel} ${observation.channels[channel] === undefined ? 'is not set' : `points at ${observation.channels[channel]}`}, the receipt says ${receipt.version}`);
  }
  if (observation.available === null) unknown.push('the destination cannot state whether it is available');
  else if (observation.available === false && observation.state === expect) found.push('availability: the destination states it is not available');
  return { label, found, unknown };
}

function verifyObservations(receipt: Manifest, given: Options): Outcome {
  const { policy: policyPath, channel, expect = 'published' } = given;
  if (!['published', 'staged'].includes(expect)) throw new Error('--expect is published or staged');
  if (!policyPath || !channel) throw new Error('Confirm with observations requires --policy and --channel');
  const expected = destinationsOf(policyPath);
  const problems: string[] = [];
  const observed = new Map<string, Manifest>();
  for (const file of given.observation) {
    let observation: Manifest;
    try {
      observation = JSON.parse(readFileSync(resolve(file), 'utf8'));
    } catch {
      problems.push(`an observation cannot be read: ${basename(file)}`);
      continue;
    }
    const reason = malformed(observation);
    if (reason) {
      problems.push(`the observation ${basename(file)} ${reason}`);
      continue;
    }
    if (observed.has(observation.destination)) problems.push(`${observation.destination}: observed twice, the evidence conflicts`);
    else observed.set(observation.destination, observation);
  }
  const lines: string[] = [];
  let failed = false;
  let unavailable = problems.length > 0;
  if (!expected.length) {
    unavailable = true;
    problems.push('the policy names no destination: there is nothing to confirm');
  }
  for (const id of expected) {
    const observation = observed.get(id);
    if (!observation) {
      unavailable = true;
      lines.push(`${id}: UNKNOWN, no observation of this destination`);
      continue;
    }
    const verdict = judge(receipt, observation, channel, expect);
    if (verdict.found?.length) {
      failed = true;
      lines.push(...verdict.found.map(finding => `${id}: ${finding}`));
    } else if (verdict.unknown?.length) {
      unavailable = true;
      lines.push(...verdict.unknown.map(reason => `${id}: UNKNOWN, ${reason}`));
    } else {
      lines.push(`${id}: confirmed ${receipt.name}@${receipt.version} at ${channel}`);
    }
  }
  for (const id of observed.keys()) if (!expected.includes(id)) lines.push(`${id}: not an expected destination, ignored`);
  lines.push(...problems.map(problem => `UNKNOWN: ${problem}`));
  if (failed) return { outcome: 'FAIL', detail: { report: `unconfirmed\n${lines.join('\n')}`, discrepancies: lines } };
  if (unavailable) return { outcome: 'UNKNOWN', detail: { report: `UNKNOWN\n${lines.join('\n')}` } };
  return { outcome: 'PASS', detail: { report: `confirmed ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) at ${channel} on ${expected.length} destination${expected.length === 1 ? '' : 's'}\n${lines.join('\n')}` } };
}
