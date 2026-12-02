// engineering/F262, F263, F264: drift compares installed files with their sources on main.
// It is handed readers only. It writes nothing and calls nothing; its one mode is audit.
// Layer 1, compareFiles: one finding per path over local text. Layer 2, fileItems: the plain data
// for Controls' injected drift judge, plus the age of a source that waits for its install.

import { createHash } from 'node:crypto';

const DAY = 86_400_000;
// One canonical value for content, whatever its path: identical text is identical data to the judge.
const content = (text) => ({ sha256: createHash('sha256').update(text).digest('hex'), text });

// A reader that fails, or finds nothing where a file is expected, is an unreadable path.
const tryRead = (read, ...args) => {
  try { const text = read(...args); return typeof text === 'string' ? text : null; } catch { return null; }
};

/** Layer 1. One `{ path, state }` per pair: same, differs, missing (no installed file) or unreadable. */
export function compareFiles({ pairs, read }) {
  return pairs.map(({ source, target }) => {
    let src, dst;
    try { src = read(source); dst = read(target); } catch { return { path: target, state: 'unreadable' }; }
    if (typeof src !== 'string') return { path: target, state: 'unreadable' };
    if (dst === null || dst === undefined) return { path: target, state: 'missing' };
    if (typeof dst !== 'string') return { path: target, state: 'unreadable' };
    return { path: target, state: src === dst ? 'same' : 'differs' };
  });
}

// The start of the current divergence: the earliest version in the unbroken trailing run of
// source versions that all differ from the installed text. A version equal to it ends the run.
const divergenceStart = (versions, liveText) => {
  let start;
  for (let i = versions.length - 1; i >= 0 && versions[i].text !== liveText; i--) start = versions[i].at;
  return start;
};

/** Layer 2. Plain items for the injected judge, the census findings and the age of each outdated item. */
export function fileItems({ sources, installed, list, readAt, lastChange, history, now, limit }) {
  const items = [], declared = [], scans = [], unknown = [], ages = {}, every = [];
  let srcNames, instNames;
  try { srcNames = list(sources); instNames = list(installed); } catch { return { items, declared, scans, ages, every, installedIds: [], unknown: [sources, installed], listFailed: true }; }
  for (const name of srcNames) {
    const src = `${sources}/${name}`, dst = `${installed}/${name}`;
    every.push(dst);
    if (!instNames.includes(name)) { declared.push(dst); continue; }
    let pin, live, pinned, main;
    try { pin = lastChange(dst); live = tryRead(readAt, 'tip', dst); pinned = tryRead(readAt, pin, src); main = tryRead(readAt, 'tip', src); } catch { live = null; }
    if (live === null || pinned === null || main === null) { unknown.push(dst); continue; }
    const item = { id: dst, pin, live: content(live), pinned: content(pinned), main: content(main) };
    // "not yet installed": the install is as it was wired, the source has moved on
    if (live === pinned && main !== live) {
      // the age needs the history: a history that cannot be read (a failed reader, or not a list) is incomplete evidence
      let past = null;
      try { past = history(src); } catch { past = null; }
      if (!Array.isArray(past)) { unknown.push(dst); continue; }
      const since = divergenceStart(past, live);
      // an outdated installation needs a version that differs from it: an empty or non-divergent history cannot establish the age
      if (since === undefined) { unknown.push(dst); continue; }
      {
        item.since = since;
        const days = Math.floor((Date.parse(now) - Date.parse(since)) / DAY);
        ages[dst] = { since, days, overdue: days > limit.days };
      }
    }
    items.push(item);
  }
  for (const name of instNames) if (!srcNames.includes(name)) scans.push(`${installed}/${name}`);
  return { items, declared, scans, ages, every, installedIds: instNames.map((n) => `${installed}/${n}`), installed, unknown: unknown.length ? unknown : undefined };
}

/** What Controls' `judgeDriftSet` takes: every declared installed id, one whole scan of the installed ids, and the items. */
export function judgeInput(result) {
  // what could not be read stays visible: a failed listing is an unreadable scan, an unreadable path is a skipped one
  const items = result.listFailed ? null : [...result.installedIds];
  const skipped = result.listFailed ? [] : [...(result.unknown ?? [])];
  return { declared: [...result.every], scans: [{ source: result.installed ?? 'installed', items, skipped }], items: result.items };
}
