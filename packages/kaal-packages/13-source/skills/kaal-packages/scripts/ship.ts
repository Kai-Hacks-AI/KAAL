import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';
import { digest, type Manifest, type Outcome } from './content.ts';

const OPTIONS = ['--destination', '--dist-tag', '--authorization', '--policy', '--protection', '--expect', '--channel', '--observation'];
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
  const receipt = readJson(resolve(path), 'Pack receipt');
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

export const ship = (receiptPath: string, args: string[]) => run(() => deliver(receiptPath, args));
export const confirm = (receiptPath: string, args: string[]) => run(() => verify(receiptPath, args));
export { run, Refusal, readReceipt, readJson };

async function deliver(receiptPath: string, args: string[]): Promise<Outcome> {
  const given = options(args);
  const { destination, 'dist-tag': distTag, authorization: authorizationPath } = given;
  if (!destination || !distTag) throw new Error('Ship requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!authorizationPath) throw new Refusal('Ship requires an authorization binding the package, destination and dist-tag', 'FAIL');
  const authorization = readJson(resolve(authorizationPath), 'authorization', 'FAIL');
  const expected: Manifest = {
    name: receipt.name,
    version: receipt.version,
    integrity: receipt.tarballIntegrity,
    destination: resolve(destination),
    distTag,
  };
  const mismatched = ['name', 'version', 'integrity', 'destination', 'distTag'].filter(field =>
    (field === 'destination' && typeof authorization[field] === 'string' ? resolve(authorization[field]) : authorization[field]) !== expected[field]);
  if (mismatched.length) {
    throw new Refusal(`The authorization does not match the Pack receipt and the requested delivery: ${mismatched.map(field => (field === 'distTag' ? 'dist-tag' : field)).join(', ')}`, 'FAIL');
  }
  // The consumer policy names where, how and under which protections the delivery happens. The protection evidence shows
  // the destination meets each of them. Ship checks both and produces neither.
  if (!given.policy) throw new Error('Ship requires the consumer policy of the delivery');
  const policy = readJson(resolve(given.policy), 'policy');
  if (typeof policy.destination !== 'string' || resolve(policy.destination) !== expected.destination) {
    throw new Refusal('The policy does not name the requested destination', 'FAIL');
  }
  if (policy.mechanism !== 'local') throw new Error(`The delivery mechanism ${JSON.stringify(policy.mechanism)} of the policy is not supported here: this Ship delivers locally`);
  if (!['staged', 'immediate'].includes(policy.release)) throw new Error('The policy does not say whether the destination releases staged or immediate: the consumer decides');
  const required = Array.isArray(policy.protections) ? policy.protections : [];
  if (!required.length) throw new Error('The policy names no required protection');
  if (!given.protection) throw new Refusal('Ship requires the evidence of the protections the policy names', 'UNKNOWN');
  const evidence = readJson(resolve(given.protection), 'protection evidence', 'UNKNOWN');
  const protectedHere = typeof evidence.destination === 'string' && resolve(evidence.destination) === expected.destination &&
    evidence.verified === true && required.every(protection => protection === evidence.protection);
  if (!protectedHere) throw new Refusal('The protection evidence does not show the required protection verified for this destination', 'FAIL');
  if (!existsSync(receipt.tarball)) throw new Refusal('The Pack artifact named by the receipt is missing: integrity cannot be verified', 'UNKNOWN');
  const bytes = readFileSync(receipt.tarball);
  if (await digest(bytes) !== receipt.tarballIntegrity) throw new Refusal('The Pack artifact differs from the receipt: integrity does not match', 'FAIL');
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

async function verify(receiptPath: string, args: string[]): Promise<Outcome> {
  // The observation options select the verification of destination observations, even with no observation at all: the
  // result is then UNKNOWN for every expected destination and never the local verification of a destination directory.
  const given = options(args);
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
