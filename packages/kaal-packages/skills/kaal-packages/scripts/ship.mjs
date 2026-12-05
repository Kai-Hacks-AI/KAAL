import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { digest } from './content.mjs';

const OPTIONS = ['--destination', '--dist-tag', '--authorization', '--policy', '--protection'];

function options(args) {
  const found = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!OPTIONS.includes(args[i]) || args[i + 1] === undefined) throw new Error(`Unrecognized argument: ${args[i]}`);
    found[args[i].slice(2)] = args[i + 1];
  }
  return found;
}

function readJson(path, what) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new Error(`The ${what} is missing or unreadable`);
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

export async function ship(receiptPath, args) {
  const given = options(args);
  const { destination, 'dist-tag': distTag, authorization: authorizationPath } = given;
  if (!destination || !distTag) throw new Error('Ship requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!authorizationPath) throw new Error('Ship requires an authorization binding the package, destination and dist-tag');
  const authorization = readJson(resolve(authorizationPath), 'authorization');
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
    throw new Error(`The authorization does not match the Pack receipt and the requested delivery: ${mismatched.map(field => (field === 'distTag' ? 'dist-tag' : field)).join(', ')}`);
  }
  // The consumer policy names where, how and under which protections the delivery happens. The protection evidence shows
  // the destination meets each of them. Ship checks both and produces neither.
  if (!given.policy) throw new Error('Ship requires the consumer policy of the delivery');
  const policy = readJson(resolve(given.policy), 'policy');
  if (typeof policy.destination !== 'string' || resolve(policy.destination) !== expected.destination) {
    throw new Error('The policy does not name the requested destination');
  }
  if (policy.mechanism !== 'local') throw new Error(`The delivery mechanism ${JSON.stringify(policy.mechanism)} of the policy is not supported here: this Ship delivers locally`);
  const required = Array.isArray(policy.protections) ? policy.protections : [];
  if (!required.length) throw new Error('The policy names no required protection');
  if (!given.protection) throw new Error('Ship requires the evidence of the protections the policy names');
  const evidence = readJson(resolve(given.protection), 'protection evidence');
  const protectedHere = typeof evidence.destination === 'string' && resolve(evidence.destination) === expected.destination &&
    evidence.verified === true && required.every(protection => protection === evidence.protection);
  if (!protectedHere) throw new Error('The protection evidence does not show the required protection verified for this destination');
  if (!existsSync(receipt.tarball)) throw new Error('The Pack artifact named by the receipt is missing: integrity cannot be verified');
  const bytes = readFileSync(receipt.tarball);
  if (await digest(bytes) !== receipt.tarballIntegrity) throw new Error('The Pack artifact differs from the receipt: integrity does not match');
  if (!existsSync(destination) || !statSync(destination).isDirectory()) throw new Error('The destination is not a directory');
  const artifact = join(destination, basename(receipt.tarball));
  if (existsSync(artifact)) throw new Error(`The destination already has ${basename(receipt.tarball)}: a delivered version is never overwritten`);
  const tagsPath = join(destination, 'dist-tags.json');
  const tags = existsSync(tagsPath) ? readJson(tagsPath, 'destination dist-tags') : {};
  const staged = join(destination, `.${basename(receipt.tarball)}.partial`);
  writeFileSync(staged, bytes);
  renameSync(staged, artifact);
  writeFileSync(tagsPath, JSON.stringify({ ...tags, [distTag]: receipt.version }, null, 2) + '\n');
  console.log(JSON.stringify({ delivered: basename(receipt.tarball), name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, distTag }, null, 2));
  return 0;
}

export async function confirm(receiptPath, args) {
  const { destination, 'dist-tag': distTag } = options(args);
  if (!destination || !distTag) throw new Error('Confirm requires --destination and --dist-tag');
  const receipt = readReceipt(receiptPath);
  if (!existsSync(destination) || !statSync(destination).isDirectory()) {
    console.log('UNKNOWN: the destination cannot be read');
    return 3;
  }
  const discrepancies = [];
  const artifact = join(destination, basename(receipt.tarball));
  if (!existsSync(artifact)) {
    discrepancies.push(`version: the destination does not hold ${receipt.name}@${receipt.version}`);
  } else if (await digest(readFileSync(artifact)) !== receipt.tarballIntegrity) {
    discrepancies.push('integrity: the delivered artifact differs from the Pack receipt');
  }
  const tagsPath = join(destination, 'dist-tags.json');
  let tags;
  try {
    tags = JSON.parse(readFileSync(tagsPath, 'utf8'));
  } catch {
    tags = undefined;
  }
  if (tags?.[distTag] !== receipt.version) {
    discrepancies.push(`dist-tag: ${distTag} ${tags?.[distTag] === undefined ? 'is not set' : `points at ${tags[distTag]}`}, the receipt says ${receipt.version}`);
  }
  if (discrepancies.length) {
    console.log(`unconfirmed\n${discrepancies.join('\n')}`);
    return 1;
  }
  console.log(`confirmed ${receipt.name}@${receipt.version} (${receipt.tarballIntegrity}) at ${distTag}`);
  return 0;
}
