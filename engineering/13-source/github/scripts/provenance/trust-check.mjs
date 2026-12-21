// engineering/CHG43 GAP2: the offline check of how the pinned trust material was acquired. No network: it replays the recorded TUF metadata in
// trust/acquisition/ through the TUF reference client's own trusted-metadata store (tuf-js, pinned in ./acquisition-tool), at the time of the
// acquisition, and binds what TUF signed to the pinned files.
//   node trust-check.mjs [trustDir] [--approved <approved trustDir | none>]   prints one JSON line { outcome: PASS | FAIL | UNKNOWN, findings };
//   exit 0, 1 or 2.
// tuf-js applies the TUF client workflow:
// - the root chain from the recorded bootstrap, each root signed by a threshold of the previous root's keys and of its own;
// - signature thresholds for timestamp, snapshot, targets and each delegated role;
// - the hashes and lengths of metadata where the delegating metadata supplies them, and the versions timestamp and snapshot state;
// - rollback against the previously approved timestamp and snapshot, when the record names them;
//   with options.approved (the trust folder approved before; null, and only null, for none), that history is anchored to it: a refresh must name it, and its
//   previous timestamp, previous snapshot and bootstrap root must be the approved folder's own timestamp, snapshot and final root, byte for
//   byte. Without options.approved the history is the record's own word, and anchoring it is the reviewer's.
// - freeze: nothing expired at the reference time.
// Engineering's own rules:
// - each pinned file is the target TUF signs, found by the client's delegation walk (paths and terminating delegations respected) and checked
//   by length and hash;
// - the authoritative expiries are exactly those of the final root and of every targets role on the way to a pinned file;
// - the expiry is the earliest of those and retrieval plus 90 days;
// - every evidence file is pinned by the manifest.
// The bootstrap root and any root rotation are the reviewer's to judge.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const DAY = 86_400_000;
const PINNED = { 'trusted-root.json': 'trusted_root.json', 'npm-keys.json': 'registry.npmjs.org/keys.json' };

async function machinery() {
  const tool = new URL('./acquisition-tool/', import.meta.url);
  const require = createRequire(new URL('package.json', tool));
  const { sha256 } = await import(new URL('node_modules/@kaihacksai/kaal-foundation/lib/sha256.mjs', tool).href);
  return { store: require('tuf-js/dist/store.js'), errors: require('tuf-js/dist/error.js'), sha256 };
}

export async function checkAcquisition(trustDir, options = {}) {
  let lib;
  try { lib = await machinery(); } catch (e) { return { outcome: 'UNKNOWN', findings: [`the acquisition tool is not installed (npm ci --prefix acquisition-tool): ${e.message}`] }; }
  const sha256 = options.sha256 ?? lib.sha256;
  const findings = [], missing = [];
  const fail = (m) => findings.push(m);
  const path = (f) => `${trustDir}/${f}`;
  const bytes = (f) => readFileSync(path(f));
  const json = (f) => { if (!existsSync(path(f))) { missing.push(`${f} is missing`); return undefined; } try { return JSON.parse(bytes(f).toString('utf8')); } catch { fail(`${f} is not JSON`); return undefined; } };
  // The rollback history anchored to the trust material approved before, which the record cannot declare for itself.
  const anchor = (approved) => {
    const read = (f) => readFileSync(`${approved}/${f}`);
    // Only null says that nothing was approved before; a folder that was given but cannot be read is never taken for a first acquisition.
    if (approved === null) { if (record.previous) fail('the record names a previous approval, but no trust material was approved before'); return; }
    if (typeof approved !== 'string' || !existsSync(`${approved}/manifest.json`)) { fail(`the approved trust material that was given (${approved}) has no readable manifest, so the history cannot be anchored`); return; }
    if (read('manifest.json').equals(bytes('manifest.json'))) return;   // the approved material itself
    if (!record.previous) { fail('a refresh omits the history of the approved trust material: the record names no previous approval'); return; }
    let prior;
    try { prior = { manifest: JSON.parse(read('manifest.json')), record: JSON.parse(read('acquisition/acquisition.json')) }; } catch (e) { fail(`the approved trust material cannot be read: ${e.message}`); return; }
    if (record.previous.version !== prior.manifest.version) fail(`the record names the previous approval ${record.previous.version}, not the approved ${prior.manifest.version}`);
    const same = (mine, theirs, what) => { try { if (!bytes(mine).equals(read(theirs))) fail(`the ${what} is not the approved one`); } catch { fail(`the ${what} cannot be compared with the approved one`); } };
    same('acquisition/previous/timestamp.json', 'acquisition/timestamp.json', 'previous timestamp');
    same('acquisition/previous/snapshot.json', `acquisition/${prior.record.snapshot}.snapshot.json`, 'previous snapshot');
    same(`acquisition/${record.roots[0]}.root.json`, `acquisition/${prior.record.roots.at(-1)}.root.json`, 'bootstrap root (the approved final root)');
  };
  const end = () => ({ outcome: findings.length ? 'FAIL' : missing.length ? 'UNKNOWN' : 'PASS', findings: [...findings, ...missing] });

  const manifest = json('manifest.json'), record = json('acquisition/acquisition.json');
  if (!manifest || !record) return end();
  const at = Date.parse(record.acquiredAt);
  if (!Number.isFinite(at)) { fail('the acquisition records no time'); return end(); }
  if (manifest.retrieved !== record.acquiredAt) fail(`the manifest's retrieval (${manifest.retrieved}) is not the acquisition time (${record.acquiredAt})`);

  // Every recorded file is pinned by the manifest, so the evidence cannot change apart from the snapshot.
  const pins = new Map((manifest.files ?? []).map((f) => [f.name, f.sha256]));
  const evidence = ['acquisition/acquisition.json', ...(record.roots ?? []).map((v) => `acquisition/${v}.root.json`), 'acquisition/timestamp.json', `acquisition/${record.snapshot}.snapshot.json`,
    ...Object.entries(record.roles ?? { targets: record.targets, 'registry.npmjs.org': record.npm }).map(([role, v]) => `acquisition/${v}.${role}.json`),
    ...(record.previous ? ['acquisition/previous/timestamp.json', 'acquisition/previous/snapshot.json'] : [])];
  for (const f of evidence) {
    if (!existsSync(path(f))) { missing.push(`${f} is missing`); continue; }
    if (pins.get(f) !== sha256(bytes(f))) fail(`${f} is not pinned by the manifest with its digest`);
  }
  if (missing.length) return end();
  if (sha256(bytes(`acquisition/${record.roots[0]}.root.json`)) !== record.bootstrap?.sha256) fail('the first root is not the recorded bootstrap root');
  if (options.approved !== undefined) anchor(options.approved);

  // The TUF client workflow, by the reference client's trusted-metadata store, at the time of the acquisition.
  const tuf = (step, fn) => { try { return fn(); } catch (e) { fail(`TUF ${step}: ${e.message}`); return undefined; } };
  const set = tuf('bootstrap root', () => new lib.store.TrustedMetadataStore(bytes(`acquisition/${record.roots[0]}.root.json`)));
  if (!set) return end();
  set.referenceTime = new Date(options.referenceTime ?? at);
  for (const v of record.roots.slice(1)) if (!tuf(`root ${v}`, () => set.updateRoot(bytes(`acquisition/${v}.root.json`)))) return end();
  // A previous timestamp and snapshot are loaded as trusted local metadata, so that the new ones cannot roll back; their own expiry is not judged.
  const expected = (e) => e instanceof lib.errors.ExpiredMetadataError || e instanceof lib.errors.BadVersionError;
  if (record.previous) try { set.updateTimestamp(bytes('acquisition/previous/timestamp.json')); } catch (e) { if (!expected(e)) fail(`TUF previous timestamp: ${e.message}`); }
  if (!tuf('timestamp', () => set.updateTimestamp(bytes('acquisition/timestamp.json')))) return end();
  if (record.previous) try { set.updateSnapshot(bytes('acquisition/previous/snapshot.json'), true); } catch (e) { if (!expected(e)) fail(`TUF previous snapshot: ${e.message}`); }
  if (!tuf('snapshot', () => set.updateSnapshot(bytes(`acquisition/${record.snapshot}.snapshot.json`)))) return end();
  const load = (role, parent) => {
    if (set.getRole(role)) return true;
    const version = set.snapshot.signed.meta?.[`${role}.json`]?.version;
    const file = `acquisition/${version}.${role}.json`;
    if (version === undefined || !existsSync(path(file))) { missing.push(`the metadata of the role ${role} is not recorded`); return false; }
    if (!tuf(role, () => { set.updateDelegatedTargets(bytes(file), role, parent); return true; })) return false;
    return true;
  };
  // The client's preorder depth-first delegation walk: a target counts only where a role whose paths cover it signs it.
  const find = (target) => {
    const stack = [['targets', 'root']], visited = new Set(), chain = [];
    while (stack.length) {
      const [role, parent] = stack.pop();
      if (visited.has(role)) continue;
      if (!load(role, parent)) return undefined;
      const metadata = set.getRole(role);
      chain.push(role);
      const info = metadata.signed.targets?.[target];
      if (info) return { info, chain };
      visited.add(role);
      const children = [];
      for (const { role: child, terminating } of metadata.signed.delegations?.rolesForTarget(target) ?? []) {
        children.push([child, role]);
        if (terminating) { stack.length = 0; break; }
      }
      stack.push(...children.reverse());
    }
    return undefined;
  };
  const authorities = new Set();
  for (const [file, target] of Object.entries(PINNED)) {
    const found = find(target);
    if (!found) { if (!missing.length) fail(`no role whose delegation covers ${target} signs it`); continue; }
    found.chain.forEach((r) => authorities.add(r));
    try { await found.info.verify(Readable.from([bytes(file)])); } catch (e) { fail(`TUF target ${target}: ${e.message}`); }
    if (pins.get(file) !== sha256(bytes(file))) fail(`${file} is not pinned by the manifest with its digest`);
  }
  if (missing.length || findings.length) return end();

  // The expiry follows from the signed metadata and the 90 days, never from a declaration.
  const signed = [[`TUF root.json v${set.root.signed.version}`, set.root.signed.expires], ...[...authorities].map((r) => [`TUF ${r}.json v${set.getRole(r).signed.version}`, set.getRole(r).signed.expires])];
  const key = (list) => JSON.stringify(list.map(([s, e]) => `${s}=${Date.parse(e)}`).sort());
  if (key((manifest.authoritativeExpiries ?? []).map((a) => [a.source, a.expires])) !== key(signed)) fail(`the manifest's authoritative expiries are not the expiries of the signed root and targets roles (${signed.map(([s]) => s).join(', ')})`);
  const earliest = Math.min(at + 90 * DAY, ...signed.map(([, e]) => Date.parse(e)));
  if (Date.parse(manifest.expires) !== earliest) fail(`the manifest's expiry is not the earliest of retrieval plus 90 days and the signed expiries (${new Date(earliest).toISOString()})`);
  return end();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), i = args.indexOf('--approved');
  const approved = i < 0 ? undefined : args[i + 1] === 'none' ? null : args[i + 1];
  if (i >= 0) args.splice(i, 2);
  const dir = args[0] ?? fileURLToPath(new URL('./trust', import.meta.url));
  const result = await checkAcquisition(dir, { approved });
  console.log(JSON.stringify(result));
  process.exitCode = result.outcome === 'PASS' ? 0 : result.outcome === 'FAIL' ? 1 : 2;
}
