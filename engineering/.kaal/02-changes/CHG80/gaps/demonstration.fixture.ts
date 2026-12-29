// Fixture of CHG80 (it dies with the Change): the controlled offline demonstration. Two legs, each made of the real pieces with only the environment faked.
//   Leg B (Confirm), on the recorded candidate sigstore@2.3.1: its recorded tarball and npm's recorded attestation pair, served by HOSTS' fake registry; the real steps of the
//   confirm job of the workflow source (the staging-run commits and HOSTS' observation, the relation block, PACKAGES' Confirm, the relation verdict), Engineering's pinned verifier.
//   The environment that is faked: the registry (HOSTS' own fake), `gh`, and the clock (one effective verification time, `fixed-clock.mjs`).
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ship } from '../../../../../packages/kaal-packages/13-source/skills/kaal-packages/scripts/ship.ts';
import { fakeNpm, git, packedPackage, shipArgs, PUBLISHER } from '../../../../../packages/kaal-packages/03-changes/CHG39/gaps/release.fixture.ts';
import { block, cleanEnv, job } from '../../CHG77/gaps/workflow.fixture.ts';
import { fakeRegistry, sri } from '../../../../../packages/kaal-hosts/11-requirements/fixtures-npmjs/fake-registry.ts';
import { PUBLISH, SLSA, installed, recordedCommit, recordedDocument, recordedIntegrity, recordedSha512, scriptsSource, statementOf, withStatement } from '../../CHG43/gaps/provenance.fixture.ts';

export const repoRoot = fileURLToPath(new URL('../../../../../', import.meta.url));
export const tarballFile = fileURLToPath(new URL('../fixtures/sigstore-2.3.1.tgz', import.meta.url));
export const attestationsFile = fileURLToPath(new URL('../../CHG43/fixtures/sigstore-2.3.1-attestations.json', import.meta.url));
export const workflowFile = process.env.KAAL_WORKFLOW_UNDER_TEST ?? join(repoRoot, 'engineering/13-source/github/workflows/kaal-publishing.yml');
export const clockFile = fileURLToPath(new URL('./fixed-clock.mjs', import.meta.url));
// The one instant every verification of a run is made at: inside the window of the pinned trust material (retrieved 2026-12-20, expires 2027-03-14), never today's date.
export const EFFECTIVE_TIME = '2026-12-22T00:00:00Z';

export type Verdict = 'PASS' | 'FAIL' | 'UNKNOWN';
export type Kind = 'positive' | 'rejecting' | 'unknown' | 'separation';
export type Observed = { id: string; leg: 'A' | 'B'; kind: Kind; what: string; expected: Verdict; verdict: Verdict; reason: string; detail?: Record<string, unknown> };

const workflow = readFileSync(workflowFile, 'utf8').split('\n');
// The run blocks of the confirm job, in order, each with its step name (the expressions the workflow engine fills in are given by the runner below).
export const confirmSteps = (): { name: string; script: string }[] => {
  const start = workflow.findIndex((l) => /^  confirm-publishing:\s*$/.test(l));
  if (start < 0) throw new Error('the confirm job is missing');
  let end = workflow.findIndex((l, i) => i > start && /^  [a-z][a-z-]*:\s*$/.test(l));
  if (end < 0) end = workflow.length;
  const steps: { name: string; script: string }[] = [];
  let name = '';
  for (let i = start; i < end; i++) {
    const n = workflow[i].match(/^      - name: (.*)$/); if (n) name = n[1];
    const one = workflow[i].match(/^        run: (?![|>])(.+)$/);
    if (one) steps.push({ name, script: one[1] });
    if (/^        run: \|\s*$/.test(workflow[i])) {
      const body: string[] = [];
      for (let j = i + 1; j < end; j++) { if (workflow[j].trim() !== '' && !workflow[j].startsWith('          ')) break; body.push(workflow[j].slice(10)); }
      steps.push({ name, script: body.join('\n').replaceAll('${{ github.repository }}', 'Kai-Hacks-AI/KAAL') });
    }
  }
  return steps;
};
const stepNamed = (prefix: string) => { const s = confirmSteps().find((x) => x.name.startsWith(prefix)); if (!s) throw new Error(`the confirm job has no step "${prefix}"`); return s.script; };

const run = (script: string, cwd: string, env: NodeJS.ProcessEnv) => new Promise<{ status: number | null; stderr: string }>((resolve) => {
  const p = spawn('bash', ['-e', '-c', script], { cwd, env }); let stderr = '';
  p.stderr.on('data', (d) => { stderr += d; }); p.stdout.resume();
  p.on('close', (status) => resolve({ status, stderr }));
});
// A reason is part of the recorded report, so it carries nothing that changes from run to run: a registry port, a synthetic commit.
export const steady = (t: string) => t.replace(/http:\/\/127\.0\.0\.1:\d+/g, 'http://<fake registry>').replace(/\b[0-9a-f]{40}\b/g, (h) => (h === recordedCommit || /^e+$/.test(h) ? h : '<commit>')).replace(/\b[0-9a-f]{12}\b/g, '<commit>');
const sha512 = (b: Buffer | string) => `sha512-${createHash('sha512').update(b).digest('base64')}`;
export const sha256File = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');
const outputs = (file: string) => Object.fromEntries(readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));

// What npmjs states of a trusted publisher is {id, oidcConfigId}; PACKAGES compares that with what the authorization declares, so the authorization declares the same.
const publisher = { id: 'tp-1', oidcConfigId: 'cfg-1' };
// What the recorded candidate's own provenance states of its builder (npm's real pair: the sigstore-js repository's release workflow).
const declaredPublisher = { provider: 'github-actions', repository: 'https://github.com/sigstore/sigstore-js', workflow: 'release.yml', ref: 'refs/heads/main' };
const identities = JSON.parse(readFileSync(join(repoRoot, 'packages/kaal-hosts/02-releases/0/0/1/rc.1/authorization.json'), 'utf8'));
export const tarball = () => readFileSync(tarballFile);

export type ConfirmScenario = {
  integrity?: string;            // the integrity the receipt and the authorization name (another artifact)
  registryBytes?: Buffer;        // what the registry serves (other bytes than the receipt names)
  dispatched?: string;           // the dispatch commit the staging run recorded
  document?: string;             // the attestation document the registry serves
  at?: string;                   // the effective verification time
  verifierInstalled?: boolean;   // false: Engineering's verifier folder without its installed dependencies
  unreachable?: boolean;         // the registry cannot be read
  distTags?: Record<string, string>;
  noReceipt?: boolean;
  repository?: string;           // CHG81: the repository publishing.json names (default: the recorded candidate's)
  declaredWorkflow?: string;     // CHG81: the workflow the authorization's declared publisher names (default: the recorded candidate's)
  noObservation?: boolean;       // CHG81: the confirm step is given no readable HOSTS observation           // the staging run left no receipt
};
export type ConfirmRun = { relation: { verdict: string; reason: string }; confirm?: { outcome: string; reason: string; packages: string; findings: string[] }; verdictStep: number | null; overall: Verdict; reason: string; requests: string[] };

let bare: string | undefined;
const uninstalledScripts = () => {
  if (bare) return bare;
  bare = join(mkdtempSync(join(tmpdir(), 'chg80-bare-')), 'scripts'); cpSync(scriptsSource, bare, { recursive: true, filter: (s) => !s.includes('node_modules') });
  process.on('exit', () => { try { rmSync(join(bare!, '..'), { recursive: true, force: true }); } catch { /* best effort */ } });
  return bare;
};

// Leg B: the confirm job of the workflow source, step by step, against the recorded candidate.
export async function confirmRun(s: ConfirmScenario = {}): Promise<ConfirmRun> {
  const scripts = s.verifierInstalled === false ? uninstalledScripts() : installed().scripts;
  const root = mkdtempSync(join(tmpdir(), 'chg80-confirm-'));
  const bytes = s.registryBytes ?? tarball();
  const integrity = s.integrity ?? recordedIntegrity;
  const dispatched = s.dispatched ?? recordedCommit;
  const document = s.document ?? recordedDocument;
  const path = '/-/npm/v1/attestations/sigstore@2.3.1';
  const options: any = { packages: {}, raw: { [path]: document } };
  const reg = await fakeRegistry(options);
  try {
    const origin = s.unreachable ? 'http://127.0.0.1:9/' : reg.origin + '/';
    options.packages.sigstore = { versions: { '2.3.1': { bytes, extra: { _npmUser: { name: 'GitHub Actions', approver: identities.approver, trustedPublisher: publisher } }, attestations: { url: `${reg.origin}${path}`, provenance: { predicateType: SLSA } } } }, distTags: s.distTags ?? { next: '2.3.1' } };
    for (const d of ['engineering/.kaal/config', '.github', 'packages', 'bin', 'staged']) mkdirSync(join(root, d), { recursive: true });
    symlinkSync(scripts, join(root, '.github/scripts')); symlinkSync(join(repoRoot, 'packages/kaal-packages'), join(root, 'packages/kaal-packages'));
    const cfg = JSON.parse(readFileSync(join(repoRoot, 'engineering/.kaal/config/publishing.json'), 'utf8')); cfg.registry = origin; cfg.github = { ...cfg.github, repository: s.repository ?? 'sigstore/sigstore-js' };
    writeFileSync(join(root, 'engineering/.kaal/config/publishing.json'), JSON.stringify(cfg));
    const auth = { ...identities, npmUser: 'GitHub Actions', name: 'sigstore', version: '2.3.1', trustedPublisher: { ...declaredPublisher, ...(s.declaredWorkflow ? { workflow: s.declaredWorkflow } : {}), ...publisher }, registry: origin, destination: origin, integrity, sourceRevision: recordedCommit, distTag: 'next', firstPublication: false };
    const authText = JSON.stringify(auth); writeFileSync(join(root, 'staged/authorization.json'), authText);
    writeFileSync(join(root, 'staged/stage.json'), JSON.stringify({ stageRun: '1', dispatchedRevision: dispatched }));
    writeFileSync(join(root, 'staged/receipt.json'), JSON.stringify({ name: 'sigstore', version: '2.3.1', tarball: 'package.tgz', tarballIntegrity: integrity, shipIntegrity: integrity, registry: origin, distTag: 'next', authorization: { digest: sha512(authText), sourceRevision: recordedCommit, firstPublication: false }, npm: { outcome: 'PASS', stageId: 'fake' } }));
    if (s.noReceipt) rmSync(join(root, 'staged/receipt.json'));
    const gh = join(root, 'bin/gh');
    writeFileSync(gh, `#!/usr/bin/env bash\ncase "$*" in *"--jq .head_sha"*) echo "${dispatched}" ;; *) echo ".github/workflows/kaal-publishing.yml main success" ;; esac\n`); chmodSync(gh, 0o755);
    const out = join(root, 'out'), sum = join(root, 'sum'); writeFileSync(out, ''); writeFileSync(sum, '');
    const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, STAGE_RUN: '1', GH_TOKEN: 'x', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_WORKSPACE: root, RUNNER_TEMP: root, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, KAAL_REPO_ROOT: repoRoot, NODE_OPTIONS: `--import ${clockFile}`, KAAL_EFFECTIVE_TIME: s.at ?? EFFECTIVE_TIME };
    delete env.NODE_TEST_CONTEXT;
    await run(stepNamed('Refuse unless the staging run'), root, env);
    await run(stepNamed('Read the staging run'), root, { ...env, REPO: 'Kai-Hacks-AI/KAAL' });
    const o = outputs(out);
    const relationRun = await run(stepNamed('Provenance commit relation'), root, { ...env, PACKAGE: 'packages/sigstore', MODE: 'confirm', AUTHORIZED_SOURCE: o.source ?? '', DISPATCHED_REVISION: o.dispatched ?? '', PROVENANCE_OBSERVATION: o.observation ?? '' });
    const o2 = outputs(out);
    const relation = { verdict: o2.verdict ?? 'UNKNOWN', reason: o2.reason ?? (relationRun.status === 0 ? 'the relation block stated no verdict' : relationRun.stderr.trim().split('\n')[0] ?? '') };
    const confirmRun = await run(stepNamed('Confirm the registry'), root, { ...env, PROVENANCE_OBSERVATION: s.noObservation ? '' : o.observation ?? '' });
    const result = existsSync(join(root, 'confirm.json')) ? JSON.parse(readFileSync(join(root, 'confirm.json'), 'utf8')) : undefined;
    const confirm = result ? { outcome: String(result.outcome), reason: String(result.reason), packages: String(result.packages?.outcome ?? 'none'), findings: (result.findings ?? []) as string[] } : undefined;
    const last = await run(stepNamed('The relation verdict'), root, { ...env, RELATION_OUTCOME: relationRun.status === 0 ? 'success' : 'failure', RELATION_VERDICT: relation.verdict });
    const rank = (v: string) => v === 'FAIL' || v === 'ERROR' ? 2 : v === 'UNKNOWN' ? 1 : 0;
    const parts: [string, string, string][] = [['relation', relation.verdict, relation.reason], ['Confirm', confirm?.outcome ?? (confirmRun.status === 0 ? 'PASS' : 'UNKNOWN'), confirm?.reason ?? confirmRun.stderr.trim().split('\n')[0] ?? '']];
    const worst = parts.reduce((a, b) => rank(b[1]) > rank(a[1]) ? b : a);
    const overall: Verdict = rank(worst[1]) === 2 ? 'FAIL' : rank(worst[1]) === 1 ? 'UNKNOWN' : 'PASS';
    return { relation: { ...relation, reason: steady(relation.reason) }, confirm, verdictStep: last.status, overall, reason: steady(`${worst[0]}: ${worst[2]}`), requests: reg.seen.map((r) => r.path) };
  } finally { await reg.close(); rmSync(root, { recursive: true, force: true }); }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// Leg A, before publication, on a synthetic controlled candidate: a package Pick and Pack really made (PACKAGES' packed-package fixture), in a repository with its own M, its
// delivering revision A and a repository of record. The real marked blocks of the workflow source (guard, release tag, tag protection, protection.json, stage inputs) run
// in order; the real PACKAGES Ship stages, with only npm doubled. Nothing is signed and no attestation is read.
export type Stage = { stage: 'Dispatch' | 'Release tag' | 'Tag protection' | 'Pack' | 'Stage'; verdict: Verdict; reason: string };
export type StageScenario = { tagging?: 'lightweight' | 'at-A'; protectionUnreadable?: boolean; shallow?: boolean; noPackReceipt?: boolean };
export type StageRunResult = { stages: Stage[]; overall: Verdict; reason: string; npmCalls: number; requests: string[]; attestationsAvailable: boolean; written?: { receipt: Record<string, unknown>; stage: Record<string, unknown>; authorization: Record<string, unknown> } };

const RECORD = 'https://github.com/Kai-Hacks-AI/KAAL.git';
const PATTERN = 'refs/tags/pick-pack-fixture@*'; // the fixture package's own tags
const first = (text: string) => { const lines = text.trim().split('\n'); const i = lines.findIndex((l) => /^(FAIL|UNKNOWN|ERROR)\b/.test(l)); const own = (i < 0 ? [lines[lines.length - 1] ?? ''] : lines.slice(i, i + 3)).map((l) => l.replace(/^(FAIL|UNKNOWN|ERROR): ?/, '').trim()).filter((l) => l !== '' && !/^release tag/.test(l)); return own.join('; ').slice(0, 300); };
const verdictOf = (status: number | null, text: string): Verdict => status === 0 ? 'PASS' : /^UNKNOWN\b/m.test(text) || /\bUNKNOWN\b/.test(text.split('\n')[0] ?? '') ? 'UNKNOWN' : 'FAIL';

export async function stageRun(context: any, s: StageScenario = {}, registry = false): Promise<StageRunResult> {
  const p = packedPackage(context); const r = p.release({ layout: 'monorepo', tagging: s.tagging ?? 'lightweight' });
  const root = r.root; const pkg = 'packages/kaal-x';
  const version = JSON.parse(readFileSync(join(root, pkg, 'package.json'), 'utf8')) as { name: string; version: string };
  const reg = registry ? await fakeRegistry({ packages: { [version.name]: { versions: { [version.version]: { bytes: Buffer.from('registry'), attestations: { url: 'http://127.0.0.1:1/attestations', provenance: { predicateType: SLSA } } } } } }, raw: {} }) : undefined;
  const registryOrigin = reg ? reg.origin : 'http://127.0.0.1:9';
  try {
    mkdirSync(join(root, 'engineering/.kaal/config'), { recursive: true }); mkdirSync(join(root, 'bin'), { recursive: true });
    writeFileSync(join(root, 'engineering/.kaal/config/publishing.json'), JSON.stringify({ registry: registryOrigin, prereleaseDistTag: 'next', github: { repository: 'Kai-Hacks-AI/KAAL', releaseTagPattern: PATTERN } }));
    const authFile = `${pkg}/02-releases/authorization.json`;
    writeFileSync(join(root, authFile), JSON.stringify({ sourceRevision: r.M, name: version.name, version: version.version, distTag: 'next', registry: registryOrigin, destination: registryOrigin, integrity: r.receipt.tarballIntegrity, trustedPublisher: PUBLISHER }));
    const ruleset = { id: 28836930, target: 'tag', enforcement: 'active', bypass_actors: [], conditions: { ref_name: { include: [PATTERN], exclude: [] } }, rules: [{ type: 'update' }, { type: 'deletion' }, { type: 'non_fast_forward' }] };
    writeFileSync(join(root, 'served.json'), JSON.stringify(s.protectionUnreadable ? null : [ruleset]));
    copyFileSync(new URL('../../CHG77/gaps/fake-curl.sh', import.meta.url), join(root, 'bin/curl')); chmodSync(join(root, 'bin/curl'), 0o755);
    const tmp = join(p.work, 'runner-temp'); mkdirSync(tmp, { recursive: true });
    const { scripts } = installed();
    const env = cleanEnv({ PATH: `${join(root, 'bin')}:${process.env.PATH}`, GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', GITHUB_REF: 'refs/heads/main', GITHUB_SHA: r.A, RUNNER_TEMP: tmp, GITHUB_STEP_SUMMARY: join(tmp, 'sum'), MODE: 'stage', PACKAGE: pkg, AUTHORIZATION: authFile, HANDOFF: 'kaal-publishing-handoff', REGISTRY: registryOrigin, KAAL_REPO_ROOT: repoRoot, PACKAGES_TOOL_SH: join(scripts, 'packages-tool.sh'), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `url.${r.record}.insteadOf`, GIT_CONFIG_VALUE_0: RECORD });
    const sh = (script: string, cwd = root, extra: Record<string, string> = {}) => spawnSync('bash', ['-e', '-c', script], { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
    const stages: Stage[] = []; let npmCalls = 0;
    const finish = (): StageRunResult => {
      const bad = stages.find((x) => x.verdict !== 'PASS');
      return { stages, overall: bad ? bad.verdict : 'PASS', reason: bad ? `${bad.stage}: ${bad.reason}` : 'every stage before publication passed and Ship staged once', npmCalls, requests: reg?.seen.map((q) => q.path) ?? [], attestationsAvailable: registry };
    };
    const record = (stage: Stage['stage'], x: { status: number | null; stderr: string; stdout: string }, ok: string): boolean => {
      const text = x.stderr + x.stdout; const v = verdictOf(x.status, text);
      stages.push({ stage, verdict: v, reason: v === 'PASS' ? ok : steady(first(text)) }); return v === 'PASS';
    };
    if (!record('Dispatch', sh(block('guard')), 'main descends from the authorized source revision and the package is unchanged since it')) return finish();
    if (!record('Release tag', sh(block('tag')), 'the release tag resolves to the source revision in the repository of record')) return finish();
    const obsStatus = sh(`record=${RECORD}; ${block('tag-protection')}`);
    if (!record('Tag protection', obsStatus, 'an active tag ruleset covers the tag without a bypass actor')) return finish();
    mkdirSync(join(root, 'kaal-publishing-handoff'), { recursive: true });
    copyFileSync(r.receiptFile, join(root, 'kaal-publishing-handoff/pack.json'));
    const derived = sh(`set -e; ${block('protection-json')}`);
    const packIntegrity = r.receipt.tarballIntegrity; const authIntegrity = JSON.parse(readFileSync(join(root, authFile), 'utf8')).integrity;
    // The fail-fast comparison the workflow's Pick-and-Pack step makes: the authorization must name the artifact Pack made.
    stages.push(authIntegrity === packIntegrity && derived.status === 0 ? { stage: 'Pack', verdict: 'PASS', reason: 'the authorization names the artifact Pack made' } : { stage: 'Pack', verdict: 'FAIL', reason: 'the authorization names another artifact than the one Pack made' });
    if (stages[stages.length - 1].verdict !== 'PASS') return finish();
    // Stage: the stage-inputs block, then PACKAGES' own Ship. A shallow checkout is a real `git clone --depth 1` of the delivering revision.
    let cwd = root;
    if (s.shallow) {
      cwd = join(p.work, 'shallow'); git(p.work, 'clone', '-q', '--depth', '1', `file://${root}`, cwd);
      mkdirSync(join(cwd, 'engineering/.kaal/config'), { recursive: true }); copyFileSync(join(root, 'engineering/.kaal/config/publishing.json'), join(cwd, 'engineering/.kaal/config/publishing.json'));
      cpSync(join(root, 'kaal-publishing-handoff'), join(cwd, 'kaal-publishing-handoff'), { recursive: true });
    }
    if (s.noPackReceipt) rmSync(join(cwd, 'kaal-publishing-handoff/pack.json'));
    const inputs = sh(`${block('stage-inputs')}\nprintf '%s\\0' "$\{SHIP_ARGS[@]}"`, cwd);
    if (inputs.status !== 0) { record('Stage', inputs, ''); return finish(); }
    const args = inputs.stdout.split('\0').slice(0, -1).map((a, i, all) => (all[i - 1] === '--repository' || all[i - 1] === '--tag-protection') ? resolve(cwd, a) : a);
    const rest = shipArgs(p.work, r, { repository: null, remote: null, tagProtection: null }).map((a, i, all) => all[i - 1] === '--protection' ? join(root, 'kaal-publishing-handoff/protection.json') : all[i - 1] === '--policy' ? join(root, 'kaal-publishing-handoff/policy.json') : a);
    for (let i = 0; i < rest.length; i++) {
      if (rest[i - 1] === '--registry') rest[i] = registryOrigin;
      if (rest[i - 1] === '--authorization') { const a = JSON.parse(readFileSync(rest[i], 'utf8')); a.destination = registryOrigin; writeFileSync(rest[i], JSON.stringify(a)); }
    }
    mkdirSync(join(root, 'kaal-publishing-release'), { recursive: true });
    rest.push('--receipt', join(root, 'kaal-publishing-release/receipt.json'));
    const npm = fakeNpm(p.work);
    const was = { ...process.env }; process.env.GIT_CONFIG_COUNT = '1'; process.env.GIT_CONFIG_KEY_0 = `url.${r.record}.insteadOf`; process.env.GIT_CONFIG_VALUE_0 = RECORD;
    let done: { outcome: string; detail?: any; diagnostics?: any[] };
    try { done = await ship(r.receiptFile, [...rest, ...args], { npm: npm.npm }); }
    finally { for (const k of ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']) delete process.env[k]; Object.assign(process.env, was); }
    npmCalls = npm.calls().length;
    const why = String(done.detail?.report ?? done.detail?.refused ?? done.diagnostics?.[0]?.message ?? '').split('\n')[0];
    stages.push({ stage: 'Stage', verdict: done.outcome as Verdict, reason: done.outcome === 'PASS' ? 'PACKAGES Ship verified the authorization, the policy, the protection and the tag, and staged once' : steady(`PACKAGES Ship: ${why || done.outcome}`) });
    const out = finish();
    if (done.outcome === 'PASS') {
      // The stage job's own derivation of stage.json (the real text of the workflow), then what Confirm will be given: the receipt, stage.json and the authorization.
      const text = stageJobText(); const a = text.indexOf('if [ -f "$RELEASE_OUT/receipt.json" ]; then'); const b = text.indexOf('\n          fi', a);
      const body = text.slice(a, b + '\n          fi'.length).split('\n').map((l) => l.replace(/^ {10}/, '')).join('\n');
      copyFileSync(rest[rest.indexOf('--authorization') + 1], join(root, 'kaal-publishing-handoff/authorization.json'));
      const d = sh(body, root, { RELEASE_OUT: 'kaal-publishing-release', GITHUB_RUN_ID: '1' });
      const read = (f: string) => JSON.parse(readFileSync(join(root, 'kaal-publishing-release', f), 'utf8'));
      if (d.status === 0) out.written = { receipt: read('receipt.json'), stage: read('stage.json'), authorization: read('authorization.json') };
    }
    return out;
  } finally { await reg?.close(); }
}
export const stageJobText = () => job('stage-publishing');
import { resolve } from 'node:path';

export { PUBLISH, SLSA, recordedCommit, recordedIntegrity, recordedSha512, recordedDocument, statementOf, withStatement, sri };

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The join, stated and checked, not run: every field the confirm job reads from the files the stage job leaves is written by the stage job (leg A's own output).
export type Reads = { receipt: string[]; stage: string[]; authorization: string[] };
export const confirmReads = (): Reads => {
  const text = job('confirm-publishing'); const found: Record<string, Set<string>> = { receipt: new Set(), stage: new Set(), authorization: new Set() };
  for (const m of text.matchAll(/(?:\$STAGED|staged)\/(receipt|stage|authorization)\.json/g)) {
    const before = text.slice(0, m.index); const call = before.slice(before.lastIndexOf('jq ')); if (!before.includes('jq ')) continue;
    if (call.includes('\n')) continue; // a path handed to a command, not a field read
    const field = call.match(/\.([A-Za-z]\w*)/)?.[1]; if (!field || (call.includes('// ') && !call.includes('// empty'))) continue; // a read with a default value is optional; one that defaults to empty is still required for a PASS (the job answers UNKNOWN without it): CHG81 moved the dispatch commit's read into the step that reads `// empty`
    found[m[1]].add(field);
  }
  return { receipt: [...found.receipt].sort(), stage: [...found.stage].sort(), authorization: [...found.authorization].sort() };
};

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The fifteen controlled cases, run for real. Expected verdicts are the PLAN's, as amended (amendment 2 records the two findings).
const shown = (r: ConfirmRun) => `relation ${r.relation.verdict}; PACKAGES Confirm ${r.confirm?.packages ?? 'none'}; job ${r.overall}`;
const rank = (v: string) => v === 'FAIL' ? 2 : v === 'UNKNOWN' ? 1 : 0;
export async function demonstrate(context: any): Promise<{ observed: Observed[]; join: { reads: Reads; written: StageRunResult['written'] } }> {
  const observed: Observed[] = [];
  const a = async (id: string, kind: Kind, what: string, expected: Verdict, s: StageScenario = {}, registry = false) => {
    const r = await stageRun(context, s, registry);
    observed.push({ id, leg: 'A', kind, what, expected, verdict: r.overall, reason: r.reason, detail: { stages: r.stages.map((x) => `${x.stage} ${x.verdict}`), npmCalls: r.npmCalls, requests: r.requests, attestationsAvailable: r.attestationsAvailable } });
    return r;
  };
  const b = async (id: string, kind: Kind, what: string, expected: Verdict, s: ConfirmScenario = {}) => {
    const r = await confirmRun(s);
    observed.push({ id, leg: 'B', kind, what, expected, verdict: r.overall, reason: r.reason, detail: { relation: r.relation.verdict, packages: r.confirm?.packages ?? 'none', job: r.overall, shown: shown(r), findings: r.confirm?.findings ?? [] } });
    return r;
  };
  const document = JSON.parse(recordedDocument);
  const altered = JSON.parse(recordedDocument); const slsa = altered.attestations.find((x: any) => x.predicateType === SLSA);
  slsa.bundle = withStatement(slsa.bundle, { ...statementOf(slsa.bundle), predicate: { ...statementOf(slsa.bundle).predicate, extra: 1 } });
  const one = { ...document, attestations: document.attestations.filter((x: any) => x.predicateType === SLSA) };
  const another = Buffer.from('another artifact than the recorded candidate');
  const staged = await a('P-A', 'positive', 'the candidate with every item consistent: stages before publication', 'PASS');
  await b('P-B', 'positive', 'the recorded candidate with every item consistent: Confirm', 'PASS');
  await a('R1', 'rejecting', 'the release tag is not at M', 'FAIL', { tagging: 'at-A' });
  await b('R2', 'rejecting', 'another artifact: the pair is authentic but not bound', 'FAIL', { integrity: sri(another), registryBytes: another });
  await b('R3', 'rejecting', 'a dispatched commit that differs from the commit P names', 'FAIL', { dispatched: 'e'.repeat(40) });
  await b('R4', 'rejecting', 'an altered bundle: not authentic', 'FAIL', { document: JSON.stringify(altered) });
  await b('R5', 'rejecting', 'other bytes on the registry than the receipt names', 'FAIL', { registryBytes: Buffer.from('other bytes') });
  await b('R6', 'rejecting', 'no stage receipt (finding: the job answers FAIL, the PLAN expected UNKNOWN)', 'FAIL', { noReceipt: true });
  await b('U1', 'unknown', 'expired trust material', 'UNKNOWN', { at: '2999-01-01T00:00:00Z' });
  await b('U2', 'unknown', 'one of the two attestations missing', 'UNKNOWN', { document: JSON.stringify(one) });
  await b('U3', 'unknown', 'the verifier is not installed', 'UNKNOWN', { verifierInstalled: false });
  await b('U4', 'unknown', 'an unreadable registry', 'UNKNOWN', { unreachable: true });
  await a('U5', 'unknown', 'a shallow clone', 'UNKNOWN', { shallow: true });
  await a('U6', 'unknown', 'tag protection that cannot be read', 'UNKNOWN', { protectionUnreadable: true });
  await a('S1', 'separation', 'staging is given the registry that serves the attestations and reads none of them', 'PASS', {}, true);
  await b('S2', 'separation', 'a good P and a contradicted pre-publication fact (the dist-tag the authorization names points elsewhere)', 'FAIL', { distTags: { next: '9.9.9' } });
  return { observed, join: { reads: confirmReads(), written: staged.written } };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// What makes the run reproducible, read from the files themselves.
export const reproducibility = () => {
  const manifestPath = 'engineering/13-source/github/scripts/provenance/trust/manifest.json';
  const manifest = JSON.parse(readFileSync(join(repoRoot, manifestPath), 'utf8'));
  const head = spawnSync('git', ['-C', repoRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const rel = (f: string) => f.slice(repoRoot.length);
  return {
    sourceRevision: head,
    fixtures: [
      { path: rel(attestationsFile), sha256: sha256File(attestationsFile) },
      { path: rel(tarballFile), sha256: sha256File(tarballFile), sha512: createHash('sha512').update(readFileSync(tarballFile)).digest('hex') },
    ],
    trust: { path: manifestPath, sha256: sha256File(join(repoRoot, manifestPath)), retrieved: manifest.retrieved as string, expires: manifest.expires as string, version: manifest.version as string },
    effectiveTime: EFFECTIVE_TIME,
  };
};

const ROWS: [string, string, string, string, string][] = [
  ['Dispatch', 'M, the authorized source commit named by the authorization, and D, the dispatched commit of the run: D descends from M and the package is unchanged since M', 'Engineering: the guard of the prepare job (workflow block `guard`)', 'before publication', 'any refusal is FAIL and stops the run before anything is installed or staged'],
  ['Release tag', 'the release tag name@version resolves to M in the repository of record', 'PACKAGES `verify package tag`, called by the prepare job (workflow block `tag`)', 'before publication', 'a tag elsewhere is FAIL; a tag that cannot be read (no remote, shallow history) is UNKNOWN; nothing is staged either way'],
  ['Tag protection', 'an active tag ruleset covers the tag, forbids update, deletion and force-push, and has no bypass actor', 'Engineering reads the GitHub rulesets once (workflow block `tag-protection`); PACKAGES Ship reads that observation', 'before publication', 'a contradiction is FAIL; rulesets that cannot be read are UNKNOWN; Ship refuses without a PASS'],
  ['Pack', 'the integrity of the packed tarball, which the authorization must name', 'PACKAGES Pick and Pack; Engineering compares the authorization with the Pack receipt', 'before publication', 'an authorization that names another artifact is FAIL before the job that can write an identity token'],
  ['Stage', 'the stage receipt (receipt.json written by PACKAGES Ship, stage.json written by the stage job) with the tarball integrity, the dist-tag, the registry and D', 'PACKAGES Ship stages and writes the receipt; the stage job writes stage.json; neither reads any attestation', 'before publication', 'unreadable or missing inputs (a shallow checkout, no Pack receipt) are UNKNOWN; a contradiction is FAIL; npm is not asked'],
  ['Confirm', "the receipt's tarball integrity and D as the staging run recorded them, read back in the confirm job", 'PACKAGES Confirm reads the receipt and stage.json; the confirm job reads D', 'before publication', 'other bytes on the registry than the receipt names, or another dist-tag, are FAIL; an absent receipt is FAIL (finding 2)'],
  ['Confirm', "P: npm's SLSA provenance and its publish attestation for the exact artifact, each authentic by Engineering's pinned verifier, bound to the receipt's integrity, and naming D", "npm generates both after publication; HOSTS observes them; Engineering's pinned verifier judges authenticity; the relation block judges the commit", 'only after publication', 'missing, expired trust material or no verifier is UNKNOWN; not authentic, not bound or naming another commit is FAIL'],
];
export const renderReport = (o: Observed[], join: { reads: Reads; written: StageRunResult['written'] }, repro = reproducibility()): string => {
  const cell = (t: string) => t.replace(/\|/g, '/').replace(/\n/g, ' ');
  const lines: string[] = [];
  lines.push('# Provenance demonstration: what is known before publication, and what only npm can add after it', '');
  lines.push('Generated by `engineering/.kaal/02-changes/CHG80/demonstrate-provenance.mjs` from one recorded run (CHG80). It is an offline, controlled demonstration of the real pieces, in two legs. It is **not** end-to-end publishing assurance, it publishes nothing, it selects no candidate, and the HOSTS rc.2 HOLD stands.', '');
  lines.push('## Evidence chain', '');
  lines.push('| Stage | Evidence | Who establishes it | Exists | When it is missing or contradicted |', '|---|---|---|---|---|');
  for (const r of ROWS) lines.push(`| ${r.map(cell).join(' | ')} |`);
  lines.push('', 'Exactly one item exists only after publication: P. Everything else about the exact candidate (M, D, the tag, its protection, the artifact integrity and the stage receipt) is known before anything is public. A Confirm-time verification, or an earlier bootstrap witness, is not candidate-specific evidence before publication.', '');
  lines.push('## Legs', '');
  lines.push('- **Leg A (before publication)** runs on a synthetic controlled candidate that Pick and Pack really made, in a repository with its own M, D, tag and repository of record: the real blocks of the workflow (guard, release tag, tag protection, stage inputs) and the real PACKAGES Ship with only npm doubled. No attestation is read.');
  lines.push('- **Leg B (Confirm)** runs on the recorded candidate `sigstore@2.3.1`: its recorded tarball and npm\'s recorded attestation pair, served by HOSTS\' fake registry, through the real steps of the confirm job, PACKAGES Confirm, HOSTS\' observation and Engineering\'s pinned verifier, at one effective verification time.');
  lines.push('- **No single run joins A and B, and none can offline.** The stage job records its own commit as the dispatched commit; the recorded pair names a commit of another repository, and no commit of this one can have that hash. A signing key to make a pair for the synthetic candidate is outside the Change.');
  lines.push(`- **The join is the contract, checked here, not run.** The confirm job reads from the receipt: ${join.reads.receipt.join(', ')}; from stage.json: ${join.reads.stage.join(', ')}; from the authorization: ${join.reads.authorization.join(', ')}. Leg A's stage job wrote a receipt with ${Object.keys(join.written?.receipt ?? {}).length} fields, a stage.json with ${Object.keys(join.written?.stage ?? {}).join(', ')} and the authorization.`, '');
  lines.push('## Recorded run', '');
  for (const x of o) lines.push(`- **${x.id}** (leg ${x.leg}, ${x.kind}): ${cell(x.what)}. Expected ${x.expected}, observed **${x.verdict}**${x.verdict === x.expected ? '' : ' (differs from expected)'}: ${cell(x.reason).slice(0, 260)}`);
  lines.push('', 'The fifteen cases are one positive (a stage leg and a Confirm leg), six rejecting, six UNKNOWN and two separation cases. UNKNOWN is never PASS and is distinct from FAIL.', '');
  lines.push('## Findings', '');
  lines.push('1. **A consistent candidate ended the confirm job UNKNOWN, not PASS (observed at CHG80; reconciled by CHG81).** The relation block was PASS (both attestations authentic and bound, naming the dispatched commit) and PACKAGES Confirm was PASS. The job then added its own older read, marked STOPGAP in the workflow, which asked `npm view <name>@<version> dist-tags` for `identities.provenance`; npm gives none, so it always added UNKNOWN ("the provenance (repository, workflow, commit) is not stated by the registry, so it cannot be compared"). CHG81 retired that read: the job now reads the verified HOSTS observation, compares the repository, and a correct publication is PASS. A missing or unreadable observation is still UNKNOWN and another repository is FAIL.');
  lines.push('2. **No stage receipt is FAIL at Confirm, not UNKNOWN.** With `receipt.json` absent the registry judge answers FAIL ("the staged receipt, authorization and stage.json are missing"); missing evidence is elsewhere UNKNOWN.', '');
  lines.push('Finding 2 is not changed: the verdict of an absent receipt stays FAIL, as the Owner required (a separate decision, if ever).', '');
  lines.push('## Reproducibility', '');
  lines.push(`- Source revision of the run: ${repro.sourceRevision}`);
  for (const f of repro.fixtures) lines.push(`- Fixture ${f.path}: sha256 ${f.sha256}${'sha512' in f ? `; sha512 ${(f as any).sha512}` : ''}`);
  lines.push(`- Pinned trust material: ${repro.trust.path} (version ${repro.trust.version}), sha256 ${repro.trust.sha256}`);
  lines.push(`- Trust material validity window: ${repro.trust.retrieved} to ${repro.trust.expires}`);
  lines.push(`- Effective verification time: ${repro.effectiveTime}`);
  lines.push('', 'The run never reads today\'s date: one clock instant is given to every Node process of leg B (`fixed-clock.mjs`). It reads the pinned trust material and never refreshes it. Re-running on the same revision gives the same table.', '');
  lines.push('## Residual risk', '');
  lines.push('- This is two controlled legs, not a release: the signing, Sigstore and npm are not exercised, only their recorded outputs; a real P can only be produced by a real publication.');
  lines.push('- Leg A doubles npm (it never reaches a registry), so the staging that npm accepts or refuses is not shown.');
  lines.push('- The pinned trust material expires (see the window above); after that leg B\'s UNKNOWN cases are what a real Confirm would also answer.', '');
  return lines.join('\n');
};
