// verify Triggers: does a change add or raise a workflow that uses pull_request_target? It reports findings and hands the verdict to the shared ratchet (kaal-controls judge-mode).
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const TARGET = 'pull_request_target';
// The accepted baseline of the ratchet is a file kept with the control (release/C131), a sorted JSON list of workflow paths. The judge reads it as Git data from the base (previous) and from the head (baseline).
export const BASELINE = 'engineering/release-management/04-controls/CTL20-gate-verify-triggers/baseline.json';

// A workflow uses the trigger only when its top-level `on:` names it. Comments and strings do not count.
export function uses(text) {
  const lines = text.split('\n').map((l) => l.replace(/\s+#.*$/, '').replace(/^#.*$/, ''));
  const at = lines.findIndex((l) => /^["']?on["']?\s*:/.test(l));
  if (at < 0) return false;
  const rest = lines[at].replace(/^["']?on["']?\s*:\s*/, '').trim();
  if (rest) return rest.replace(/[\[\]\s]/g, '').split(',').includes(TARGET);
  const block = [];
  for (const l of lines.slice(at + 1)) { if (l.trim() === '') continue; if (/^\S/.test(l)) break; block.push(l); }
  if (!block.length) return false;
  const indent = Math.min(...block.map((l) => l.match(/^ */)[0].length));
  return block.some((l) => l.match(/^ */)[0].length === indent && (new RegExp(`^ {${indent}}(-\\s*)?${TARGET}\\s*:?\\s*$`)).test(l));
}

// The ratchet rule is written once, in kaal-controls' judge-mode. This judge only reports findings and hands them over.
// If judge-mode is absent on the base, the answer is UNKNOWN, which never passes.
let judgeMode = null;
try { ({ judgeMode } = await import(new URL('../../../../packages/kaal-controls/skills/kaal-controls/scripts/judge-mode.mjs', import.meta.url).href)); } catch { judgeMode = null; }

// The findings of a tree: the sorted paths of the workflows that use the trigger.
export const findingsOf = (tree) => Object.keys(tree).filter((p) => /\.ya?ml$/.test(p) && uses(tree[p])).sort();

const listOf = (text) => { if (text === null || text === undefined) return null; try { const x = JSON.parse(text); return Array.isArray(x) ? x : null; } catch { return null; } };

// previous: the accepted baseline, the baseline file of the base, read as Git data, never a file of the pull request. baseline: the baseline file of the head. A pull request that resolves a use names it out of the file in the same change, or the allowance is stale (controls' ratchet says so).
// fallback: the baseline file of the default branch, as text. It is the accepted baseline only when the base holds no baseline file at all, a base that predates the control (a collector not yet synced); a base whose file is unreadable stays UNKNOWN. The head cannot widen it: a name the head's file adds to the allowance is growth against it.
export function judge({ base, head, fallback }) {
  if (!base || !head || !Object.keys(base).length) return { verdict: 'UNKNOWN', reasons: ['the base or the head workflows could not be read'] };
  if (!judgeMode) return { verdict: 'UNKNOWN', reasons: ['judge-mode is absent on the base'] };
  // release/C268: when neither the base nor the default branch holds a baseline file the ratchet has ended (release/CTL20 is a plain preventive control): any use fails, with no allowance. Nothing of the ratchet history is read. A baseline file that is present but unreadable (null) is not absence: it stays UNKNOWN below.
  const plain = () => {
    const used = findingsOf(head);
    return { verdict: used.length ? 'FAIL' : 'PASS', reasons: used.map((p) => `${p} uses ${TARGET}: no workflow may`), base: 0, head: used.length, findings: used, previous: [] };
  };
  if (base[BASELINE] === undefined && fallback === undefined) return plain();
  const fromDefault = base[BASELINE] === undefined && fallback !== undefined;
  const previous = listOf(fromDefault ? fallback : base[BASELINE]);
  if (!previous) return { verdict: 'UNKNOWN', reasons: ['the accepted baseline of the base could not be read'] };
  // release/C268: an accepted baseline that is empty already forbids every use, so a head that drops the file widens nothing: judged plain. A non-empty accepted list cannot be dropped (UNKNOWN below), and a head file that is present but unreadable (null) is not a dropped file.
  if (previous.length === 0 && head[BASELINE] === undefined) return plain();
  const baseline = listOf(head[BASELINE]);
  if (!baseline) return { verdict: 'UNKNOWN', reasons: ['the baseline of the head could not be read'] };
  const findings = findingsOf(head);
  const r = judgeMode({ mode: 'ratchet', findings, baseline, previous });
  if (r.verdict === 'UNKNOWN') return { verdict: 'UNKNOWN', reasons: [`the ratchet could not judge: ${r.reason}`] };
  const reasons = [
    ...(r.new ?? []).map((p) => `${p} uses ${TARGET} and did not on the base`),
    ...(r.grew ?? []).map((p) => `${p} is in the baseline of the head and not in the accepted baseline of the base`),
    ...(r.stale ?? []).map((p) => `${p} is in the baseline and no longer uses ${TARGET}: take it out of the baseline in the same change`),
  ];
  return { verdict: r.verdict, reasons, base: previous.length, head: findings.length, findings, previous, ...(fromDefault ? { fromDefault } : {}), ...(r.next ? { next: r.next } : {}) };
}

export function readTree(dir) {
  const out = {};
  for (const f of readdirSync(dir)) if (/\.ya?ml$/.test(f)) out[`.github/workflows/${f}`] = readFileSync(join(dir, f), 'utf8');
  return out;
}

export function read(root, ref) {
  const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
  const out = {};
  for (const p of git('ls-tree', '-r', '--name-only', ref, '--', '.github/workflows').split('\n').filter((x) => /\.ya?ml$/.test(x))) out[p] = git('show', `${ref}:${p}`);
  // Absent is established from a tree that was read successfully, never from the failure of an object read: `ls-tree` of the path succeeds and lists nothing when the path is not in the tree.
  // If the tree itself cannot be read, ls-tree throws and so does this function (the caller answers UNKNOWN). If the path is listed but its blob cannot be read, the file is unreadable (null), not absent.
  const listed = git('ls-tree', '--name-only', ref, '--', BASELINE).split('\n').filter(Boolean);
  if (listed.length > 0) { try { out[BASELINE] = git('show', `${ref}:${BASELINE}`); } catch { out[BASELINE] = null; } }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? undefined : process.argv[i + 1]; };
  let r;
  try {
    const root = arg('--root') || '.';
    // --fallback <ref>: the default branch, whose baseline file is the accepted one when the base predates the control
    const fb = arg('--fallback') ? read(root, arg('--fallback'))[BASELINE] : undefined;
    r = judge({ base: read(root, arg('--base')), head: read(root, arg('--head')), fallback: fb });
  } catch (e) { r = { verdict: 'UNKNOWN', reasons: [String(e.message)] }; }
  console.log(`${r.verdict}${r.reasons.length ? `: ${r.reasons.join('; ')}` : ''}${r.fromDefault ? " (the accepted baseline is the default branch's: the base holds none)" : ''}`);
  process.exit({ PASS: 0, FAIL: 1, UNKNOWN: 2 }[r.verdict]);
}
