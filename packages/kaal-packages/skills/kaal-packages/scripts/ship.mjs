import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';
import { digest } from './content.mjs';

const OPTIONS = ['--destination', '--dist-tag', '--authorization', '--policy', '--protection', '--expect'];

function options(args) {
  const found = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!OPTIONS.includes(args[i]) || args[i + 1] === undefined) throw new Error(`Unrecognized argument: ${args[i]}`);
    found[args[i].slice(2)] = args[i + 1];
  }
  return found;
}

// A refusal is a finding about the delivery, not a failure of the command. SHARES gives the statuses: an established
// negative (a missing or mismatched authorization, a failed protection) is FAIL, evidence that cannot be obtained is
// UNKNOWN, and anything that stops the command from judging at all (usage, consumer configuration) is ERROR.
class Refusal extends Error {
  constructor(message, outcome) {
    super(message);
    this.outcome = outcome;
  }
}

function readJson(path, what, outcome) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    const message = `The ${what} is missing or unreadable`;
    throw outcome ? new Refusal(message, outcome) : new Error(message);
  }
}

// The Pack receipt is the only description of the artifact. Ship and Confirm never repack.
function readReceipt(path) {
  const receipt = readJson(resolve(path), 'Pack receipt');
  for (const field of ['name', 'version', 'tarball', 'tarballIntegrity']) {
    if (typeof receipt[field] !== 'string' || !receipt[field]) throw new Error(`The Pack receipt has no ${field}`);
  }
  return receipt;
}


// The command contract belongs to SHARES: statuses, exit codes and the result envelope come from its library. Ship and
// Confirm keep their own report in the envelope's detail and decide nothing about the contract.
async function run(fn) {
  let result;
  try {
    const { outcome, detail } = await fn();
    result = createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', outcome, detail });
  } catch (error) {
    console.error(`KAAL PACKAGES: ${error.message}`);
    result = error instanceof Refusal
      ? createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', outcome: error.outcome, detail: { refused: error.message } })
      : createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'COMMAND_ERROR', message: error.message }] });
  }
  console.log(serialize(result));
  return exitCodeOf(result);
}

export const ship = (receiptPath, args) => run(() => deliver(receiptPath, args));
export const confirm = (receiptPath, args) => run(() => verify(receiptPath, args));

async function deliver(receiptPath, args) {
  const given = options(args);
  const { destination, 'dist-tag': distTag, authorization: authorizationPath } = given;
  if (!destination || !distTag) throw new Error('Ship requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!authorizationPath) throw new Refusal('Ship requires an authorization binding the package, destination and dist-tag', 'FAIL');
  const authorization = readJson(resolve(authorizationPath), 'authorization', 'FAIL');
  const expected = {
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

async function verify(receiptPath, args) {
  const { destination, 'dist-tag': distTag, expect = 'published' } = options(args);
  if (!['published', 'staged'].includes(expect)) throw new Error('--expect is published or staged');
  if (!destination || !distTag) throw new Error('Confirm requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!existsSync(destination) || !statSync(destination).isDirectory()) {
    return { outcome: 'UNKNOWN', detail: { report: 'UNKNOWN: the destination cannot be read' } };
  }
  const discrepancies = [];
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
    let record;
    try {
      record = JSON.parse(readFileSync(join(destination, 'staging', 'staged.json'), 'utf8'));
    } catch {
      return { outcome: 'UNKNOWN', detail: { report: 'UNKNOWN: the staged record of the destination cannot be read' } };
    }
    const staged = [];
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
  let tags;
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

const confirmed = report => ({ outcome: 'PASS', detail: { report } });
const unconfirmed = discrepancies => ({ outcome: 'FAIL', detail: { report: `unconfirmed\n${discrepancies.join('\n')}`, discrepancies } });
