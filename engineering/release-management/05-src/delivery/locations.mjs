// The delivery locations of KAAL, read from the declaration of the delivery architecture (release/A67). Pure but for the one file read.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DECLARATION = join(dirname(fileURLToPath(import.meta.url)), '../../03-architecture/A67-delivery-locations/delivery-locations.json');

const NAME = /^[A-Za-z0-9_.-]+$/;

// One entry of `locations` (a root) or of `files` (a file at the repository root): a safe single-segment name and a boolean `wirable`.
function entry(e, key, kind, seen) {
  const n = e?.[key];
  if (typeof n !== 'string' || !NAME.test(n) || n === '.' || n === '..') throw new Error(`the delivery declaration has a malformed ${kind}: ${String(n)}`);
  if (seen.has(n)) throw new Error(`the delivery declaration names ${n} twice`);
  seen.add(n);
  if (typeof e.wirable !== 'boolean') throw new Error(`the delivery declaration does not say whether ${n} is wirable`);
  return n;
}

const SHAPES = ['baseline-list', 'baseline-keyed', 'history-line'];
const BASELINES = ['baseline-list', 'baseline-keyed'];
const COMPANION_PATH = /^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)+$/;

// The companions (release/C206, per ratchet release/C215): the closed list of solution files a retirement WIRE may carry beside its delivery. Strict: a safe path of at least two segments
// that is not under a wirable root, a known shape, a ratchet name, no path twice, and per ratchet exactly one baseline and one history. A declaration without the field has none.
function companionList(raw, wirable) {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new Error('the delivery declaration has a malformed companions list');
  const paths = new Set(), out = [];
  for (const c of raw) {
    const { path, shape, ratchet } = c ?? {};
    if (typeof path !== 'string' || !COMPANION_PATH.test(path) || path.split('/').some((s) => s === '.' || s === '..')) throw new Error(`the delivery declaration has a malformed companion: ${String(path)}`);
    if (!SHAPES.includes(shape)) throw new Error(`the delivery declaration gives the companion ${path} an unknown shape: ${String(shape)}`);
    if (typeof ratchet !== 'string' || !ratchet) throw new Error(`the delivery declaration names no ratchet for the companion ${path}`);
    if (wirable.includes(path.split('/')[0])) throw new Error(`the delivery declaration names the companion ${path} under a wirable root`);
    if (paths.has(path)) throw new Error(`the delivery declaration names the companion ${path} twice`);
    paths.add(path);
    out.push({ path, shape, ratchet });
  }
  for (const r of new Set(out.map((c) => c.ratchet))) {
    const mine = out.filter((c) => c.ratchet === r);
    if (mine.filter((c) => BASELINES.includes(c.shape)).length !== 1 || mine.filter((c) => c.shape === 'history-line').length !== 1) throw new Error(`the delivery declaration gives the ratchet ${r} other than one baseline and one history`);
  }
  return out;
}

// Validates a parsed declaration and returns { roots, wirable, files, companions }. `roots` and `files` are the delivery locations (every one is delivery),
// `wirable` the roots a WIRE may install into. Throws on anything malformed: a consumer never falls back to a list of its own.
export function parseLocations(json) {
  const list = json?.locations;
  if (!Array.isArray(list) || !list.length) throw new Error('the delivery declaration has no locations');
  const named = json.files ?? [];
  if (!Array.isArray(named)) throw new Error('the delivery declaration has a malformed files list');
  const seen = new Set();
  const roots = [], wirable = [], files = [];
  for (const l of list) {
    const r = entry(l, 'root', 'root', seen);
    roots.push(r);
    if (l.wirable) wirable.push(r);
  }
  for (const f of named) files.push(entry(f, 'path', 'file', seen));
  return { roots, wirable, files, companions: companionList(json.companions, wirable) };
}

export function readLocations(path = DECLARATION) {
  return parseLocations(JSON.parse(readFileSync(path, 'utf8')));
}

// One file under a wirable root: safe characters, at least two segments, no `..`, not absolute.
export function wirableTarget(path, locations) {
  if (typeof path !== 'string' || !/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)+$/.test(path)) return false;
  const parts = path.split('/');
  if (parts.includes('..') || parts.includes('.')) return false;
  return Boolean(locations?.wirable?.includes(parts[0]));
}

// Is this repository-relative path a delivery path: under a delivery root, or one of the delivery files at the root?
export function isDelivery(path, locations) {
  const parts = String(path).split('/');
  return Boolean(locations) && (parts.length > 1 ? locations.roots.includes(parts[0]) : locations.files.includes(parts[0]));
}

// Is this repository-relative path a declared companion (release/C206)?
export function isCompanion(path, locations) {
  return Boolean(locations?.companions?.some((c) => c.path === path));
}
