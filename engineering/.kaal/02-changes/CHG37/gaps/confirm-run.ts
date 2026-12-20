// Fixture of CHG37 (not a Case): runs the real `run:` blocks of the confirm job of kaal-publishing.yml, in order, in a temporary repository.
// Fake the environment, not the behaviour: the registry is HOSTS' own fake (served on localhost), `gh` is a stub that answers the staging-run question,
// everything else is the real shell, jq, packages-tool.sh and the real PACKAGES tool after the job's own installation.
import { createHash } from 'node:crypto';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fakeRegistry, sri } from '../../../../../packages/kaal-hosts/11-requirements/fixtures-npmjs/fake-registry.ts';

const repoRoot = new URL('../../../../../', import.meta.url).pathname;
const workflow = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8').split('\n');

// The run blocks of the confirm job, in order, each with its step name.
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

export type Scenario = { bytes?: Buffer; published?: Buffer; distTags?: Record<string, string>; identities?: boolean; firstPublication?: boolean; unreachable?: boolean };
// Asynchronous on purpose: the fake registry lives in this process and must keep answering while the job runs.
const run = (script: string, cwd: string, env: NodeJS.ProcessEnv) => new Promise<{ status: number | null; stderr: string }>((resolve) => {
  const p = spawn('bash', ['-e', '-c', script], { cwd, env }); let stderr = '';
  p.stderr.on('data', (d) => { stderr += d; }); p.stdout.resume();
  p.on('close', (status) => resolve({ status, stderr }));
});
const sha512 = (b: Buffer | string) => `sha512-${createHash('sha512').update(b).digest('base64')}`;
// What npmjs states of a trusted publisher is {id, oidcConfigId}; PACKAGES compares that with what the authorization declares, so the fake authorization declares the same.
const publisher = { id: 'tp-1', oidcConfigId: 'cfg-1' };
const real = JSON.parse(readFileSync(join(repoRoot, 'packages/kaal-hosts/02-releases/0/0/1/rc.1/authorization.json'), 'utf8'));

let repo: string | undefined; let installed = false;
const base = () => {
  if (repo) return repo;
  repo = mkdtempSync(join(tmpdir(), 'chg37-'));
  mkdirSync(join(repo, 'engineering/13-source/github/workflows'), { recursive: true }); mkdirSync(join(repo, 'engineering/.kaal/config'), { recursive: true }); mkdirSync(join(repo, 'packages'), { recursive: true });
  cpSync(join(repoRoot, 'engineering/13-source/github/scripts/packages-tool.sh'), join(repo, 'engineering/13-source/github/scripts/packages-tool.sh'));
  cpSync(join(repoRoot, 'packages/kaal-packages'), join(repo, 'packages/kaal-packages'), { recursive: true, filter: (s) => !s.includes('node_modules') });
  mkdirSync(join(repo, 'bin')); const gh = join(repo, 'bin/gh'); writeFileSync(gh, '#!/usr/bin/env bash\necho ".github/workflows/kaal-publishing.yml main success"\n'); chmodSync(gh, 0o755);
  process.on('exit', () => { try { rmSync(repo!, { recursive: true, force: true }); } catch { /* best effort */ } });
  return repo;
};

export const confirm = async (s: Scenario = {}) => {
  const root = base();
  const bytes = s.bytes ?? Buffer.from('the published tarball of the fake release');
  const pkg = { name: real.name, version: real.version };
  const reg = await fakeRegistry({ packages: { [pkg.name]: { versions: { [pkg.version]: { bytes: s.published ?? bytes, extra: s.identities === false ? {} : { _npmUser: { name: real.npmUser, approver: real.approver, trustedPublisher: publisher } } } }, distTags: s.distTags ?? { next: pkg.version, latest: '0.0.0' } } } });
  try {
    const origin = s.unreachable ? 'http://127.0.0.1:9/' : reg.origin + '/';
    const cfg = JSON.parse(readFileSync(join(repoRoot, 'engineering/.kaal/config/publishing.json'), 'utf8')); cfg.registry = origin;
    writeFileSync(join(root, 'engineering/.kaal/config/publishing.json'), JSON.stringify(cfg));
    rmSync(join(root, 'staged'), { recursive: true, force: true }); mkdirSync(join(root, 'staged'));
    const auth = { ...real, trustedPublisher: publisher, registry: origin, destination: origin, integrity: sri(bytes), firstPublication: s.firstPublication === true };
    const authText = JSON.stringify(auth); writeFileSync(join(root, 'staged/authorization.json'), authText);
    writeFileSync(join(root, 'staged/stage.json'), JSON.stringify({ stageRun: '1', dispatchedRevision: auth.sourceRevision }));
    writeFileSync(join(root, 'staged/receipt.json'), JSON.stringify({ name: pkg.name, version: pkg.version, tarball: 'package.tgz', tarballIntegrity: sri(bytes), shipIntegrity: sri(bytes), registry: origin, distTag: 'next', authorization: { digest: sha512(authText), sourceRevision: auth.sourceRevision, firstPublication: auth.firstPublication }, npm: { outcome: 'PASS', stageId: 'fake' } }));
    const out = join(root, 'out'), sum = join(root, 'sum'); writeFileSync(out, ''); writeFileSync(sum, '');
    const env = { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, STAGE_RUN: '1', GH_TOKEN: 'x', GITHUB_REPOSITORY: 'Kai-Hacks-AI/KAAL', RUNNER_TEMP: root, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, KAAL_REPO_ROOT: root };
    let status: number | null = 0; let err = '';
    for (const step of confirmSteps()) {
      // The job's installation runs once for the whole file (it needs the network): the first scenario pays for it.
      if (/npm ci/.test(step.script) && installed) continue;
      const r = await run(step.script, root, env);
      if (/npm ci/.test(step.script)) installed = r.status === 0;
      status = r.status; err = r.stderr;
      if (r.status !== 0 && !/Confirm the registry/.test(step.name)) break;
    }
    const confirmJson = existsSync(join(root, 'out')) ? readFileSync(out, 'utf8') : '';
    const result = confirmJson.split('\n').find((l) => l.startsWith('result='));
    const jsonFile = join(root, 'confirm.json');
    return { status, err, confirmJson: existsSync(jsonFile) ? JSON.parse(readFileSync(jsonFile, 'utf8')) : undefined, result: result ? JSON.parse(result.slice(7)) : undefined, summary: readFileSync(sum, 'utf8') };
  } finally { await reg.close(); }
};
