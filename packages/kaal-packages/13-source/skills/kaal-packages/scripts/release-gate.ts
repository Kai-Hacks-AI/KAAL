import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { identityAt } from './bind.ts';
import { verifyTag } from './verify-tag.ts';
import type { Manifest, Outcome } from './content.ts';

// REQ34 (CHG35, completed by CHG39): the release-tag gate, one function used by Ship before it delivers and callable on its own.
// It reads the repository, the repository of record and Engineering's tag-protection observation. It asks no destination,
// creates no tag and calls no GitHub API. A contradicted condition is FAIL, evidence that cannot be obtained is UNKNOWN, and
// every condition is judged so that each reason is named; FAIL takes precedence.
const git = (cwd: string, ...args: string[]) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const COMMIT = /^[0-9a-f]{40}$/;
const RULES = ['update', 'deletion', 'non_fast_forward'];

export type GateInput = { repository?: string; remote?: string; tagProtection?: string };

export async function releaseGate(receipt: Manifest, authorization: Manifest, input: GateInput): Promise<Outcome> {
  const tag = `${receipt.name}@${receipt.version}`;
  const ref = `refs/tags/${tag}`;
  const fails: string[] = [];
  const unknowns: string[] = [];
  const m = authorization.sourceRevision;
  const named = typeof m === 'string' && COMMIT.test(m);
  if (!named) fails.push(`source: the authorization names no source commit as a full commit id (sourceRevision is ${JSON.stringify(m ?? null)})`);
  const repository = input.repository === undefined ? undefined : resolve(input.repository);
  // A git that cannot be started (absent, not executable) is evidence that cannot be obtained: UNKNOWN, never an ERROR.
  const inside = repository !== undefined && existsSync(repository) ? git(repository, 'rev-parse', '--is-inside-work-tree') : undefined;
  const readable = inside !== undefined && !inside.error && inside.status === 0 && (inside.stdout ?? '').trim() === 'true';
  if (repository === undefined) unknowns.push('repository: no repository was given (--repository) to read the release tag and the source commit from');
  else if (inside?.error) unknowns.push(`repository: git cannot be run to read ${input.repository} (${inside.error.message})`);
  else if (!readable) unknowns.push(`repository: ${input.repository} cannot be read as a git work tree`);
  if (input.remote === undefined) unknowns.push('tag: no repository of record was given (--remote): the tag is never judged from the local clone alone');
  if (named && readable) {
    if (input.remote !== undefined) {
      const tagged = verifyTag([repository!, tag, '--commit', m, '--remote', input.remote]);
      const report = String(tagged.detail?.report ?? '').replace(/^(unconfirmed\n|UNKNOWN: )/, '');
      if (tagged.outcome === 'FAIL') fails.push(`tag: ${report}`);
      else if (tagged.outcome !== 'PASS') unknowns.push(`tag: ${report}`);
    }
    if (git(repository!, 'cat-file', '-e', `${m}^{commit}`).status !== 0) {
      unknowns.push(`source: the source commit ${m} is not in the repository, so its content and ancestry cannot be read`);
    } else {
      const ancestor = git(repository!, 'merge-base', '--is-ancestor', m, 'HEAD');
      if (ancestor.status === 1) fails.push(`source: the source commit ${m} is not an ancestor of the revision ${(git(repository!, 'rev-parse', 'HEAD').stdout ?? '').trim() || 'HEAD'} that carries the delivery`);
      else if (ancestor.status !== 0) unknowns.push(`source: whether ${m} is an ancestor of the delivering revision cannot be read`);
      const identity = await identityAt(repository!, m, receipt.identity);
      if (identity.discrepancy) fails.push(identity.discrepancy);
      if (identity.unavailable) unknowns.push(identity.unavailable);
      if (identity.unselectable) unknowns.push(identity.unselectable);
    }
  }
  judgeProtection(input.tagProtection, ref, input.remote, fails, unknowns);
  if (fails.length) return { outcome: 'FAIL', detail: { report: `release tag gate: FAIL\n${[...fails, ...unknowns].join('\n')}`, fails, unknowns } };
  if (unknowns.length) return { outcome: 'UNKNOWN', detail: { report: `release tag gate: UNKNOWN\n${unknowns.join('\n')}`, fails, unknowns } };
  return { outcome: 'PASS', detail: { report: `release tag gate: PASS, ${tag} resolves to ${m} in the repository of record, the content there is the artifact, and the tag is protected. Whether the package changed between M and the delivering revision is not judged here: that is the dispatch guard's`, fails, unknowns } };
}

// Engineering's observation of the live tag ruleset (CHG62, shape settled in CHG35). Ship judges every field against the tag it
// checked, and the repository of record it verified the tag in (D5), and never takes the observation's own verdict alone. Missing or malformed evidence is UNKNOWN, never inferred protection.
function judgeProtection(path: string | undefined, ref: string, remote: string | undefined, fails: string[], unknowns: string[]): void {
  if (path === undefined) { unknowns.push('protection: no tag-protection observation was given (--tag-protection)'); return; }
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(readFileSync(resolve(path), 'utf8'));
  } catch {
    unknowns.push(`protection: the tag-protection observation ${path} cannot be read as one JSON object`); return;
  }
  if (o === null || typeof o !== 'object' || Array.isArray(o)) { unknowns.push(`protection: the tag-protection observation ${path} is not one JSON object`); return; }
  if (o.outcome === 'FAIL') fails.push('protection: the observation states FAIL: the tag is not protected');
  else if (o.outcome !== 'PASS') unknowns.push(`protection: the observation states ${JSON.stringify(o.outcome ?? null)}, not PASS`);
  if (typeof o.covers !== 'string') unknowns.push('protection: the observation states no covered ref');
  else if (o.covers !== ref) fails.push(`protection: the observation covers ${o.covers}, not ${ref}`);
  // The observation is bound to the repository of record Ship read the tag in, stated as the same string Ship is given as --remote.
  if (typeof o.repository !== 'string' || o.repository === '') unknowns.push('protection: the observation names no repository of record');
  else if (remote !== undefined && o.repository !== remote) fails.push(`protection: the observation is of the repository ${o.repository}, not of the repository of record ${remote}`);
  if (!Number.isSafeInteger(o.rulesetId) || (o.rulesetId as number) <= 0) unknowns.push('protection: the observation names no ruleset id');
  if (typeof o.target !== 'string') unknowns.push('protection: the observation states no ruleset target');
  else if (o.target !== 'tag') fails.push(`protection: the ruleset targets ${o.target}, not tags`);
  if (typeof o.enforcement !== 'string') unknowns.push('protection: the observation states no enforcement');
  else if (o.enforcement !== 'active') fails.push(`protection: the ruleset enforcement is ${o.enforcement}, not active`);
  if (!Array.isArray(o.rules)) unknowns.push('protection: the observation lists no rules');
  else for (const rule of RULES) if (!o.rules.includes(rule)) fails.push(`protection: the rule ${rule} is missing`);
  if (!Array.isArray(o.bypassActors)) unknowns.push('protection: the observation lists no bypass actors');
  else if (o.bypassActors.length) fails.push(`protection: ${o.bypassActors.length} bypass actor(s) can move or delete the tag`);
}
