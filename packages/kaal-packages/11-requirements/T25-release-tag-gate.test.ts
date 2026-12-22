/*---
id: TC101
guid: ee67e62f-5dba-4bd0-a3ae-e12ec0584236
verifies: [4e0a3564-38d8-40d7-8080-effd638dd127]
---*/
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { probeNoOverwrite } from './fixtures/destination.ts';
import { output } from './fixtures/pick-pack.ts';
import { reportOf, resultOf } from './fixtures/shares.ts';
import { setup } from './fixtures/source.ts';
import { git, observation, released, within } from './fixtures/release.ts';
import { releaseGate } from '../13-source/skills/kaal-packages/scripts/release-gate.ts';
import { identityAt } from '../13-source/skills/kaal-packages/scripts/bind.ts';

// REQ34: Ship delivers only when the release tag <name>@<version> resolves to the authorized source commit M in the repository of
// record, M is an ancestor of the delivering revision, the content at M is the artifact, and Engineering's observation of the tag
// ruleset for that repository and that tag holds field by field. The installed command is run, as a consumer runs it. A package
// sits at the root of its repository, or inside a larger one as every KAAL package does: the export of the content at a revision
// runs from the top of the work tree, which bind and the gate share (CHG39 found that bind exported nothing for a subfolder).
// Promoted from CHG39's TC98 to TC100; whether the package changed between M and the delivering revision is the dispatch guard's.
function delivery(context: any, layout: 'root' | 'inside') {
  const { work, toolTarball, command, pick } = setup(context);
  const top = layout === 'root' ? join(work, 'kaal-x') : join(work, 'repository');
  if (layout === 'inside') { mkdirSync(join(top, 'packages'), { recursive: true }); writeFileSync(join(top, 'README.md'), '# A larger repository\n'); }
  const folder = layout === 'root' ? 'kaal-x' : join('repository', 'packages', 'kaal-x');
  const receipt = output(command('pack', pick(folder).handoff, '--tool-tarball', toolTarball));
  const receiptFile = join(work, 'pack.json');
  writeFileSync(receiptFile, JSON.stringify(receipt));
  const source = join(work, folder);
  const release = released(source, receipt, { top });
  let n = 0;
  const file = (name: string, value: unknown) => { const path = join(work, `${name}-${++n}.json`); writeFileSync(path, JSON.stringify(value)); return path; };
  const ship = (args: string[] = release.args, authorization: Record<string, unknown> = {}) => {
    const destination = join(work, `destination-${++n}`);
    mkdirSync(destination);
    const result = command('ship', receiptFile, '--destination', destination, '--dist-tag', 'next',
      '--authorization', file('authorization', { name: receipt.name, version: receipt.version, integrity: receipt.tarballIntegrity, destination, distTag: 'next', sourceRevision: release.sourceRevision, ...authorization }),
      '--policy', file('policy', { destination, mechanism: 'local', release: 'staged', protections: ['no-overwrite'] }),
      '--protection', file('protection', probeNoOverwrite(destination)), ...args);
    return { result, delivered: readdirSync(destination) };
  };
  const bind = () => command('bind', receiptFile, '--repository', source);
  return { work, top, source, receipt, release, ship, bind, file };
}

for (const layout of ['root', 'inside'] as const) {
  test(`TC101 verifies REQ34: a package ${layout === 'root' ? 'at the root of its repository' : 'inside a larger repository'} is delivered when its release tag stands for the authorized source, and bind confirms the tag`, context => {
    const { top, source, release, ship, bind } = delivery(context, layout);
    if (layout === 'inside') assert.equal(within(top, source), 'packages/kaal-x');
    const { result, delivered } = ship();
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(delivered, ['staging'], 'delivered to staging');
    assert.notEqual(git(top, 'rev-parse', 'HEAD'), release.sourceRevision, 'delivered from a later revision than M');
    const bound = bind();
    assert.equal(bound.status, 0, bound.stderr || bound.stdout);
    assert.match(reportOf(bound), /^confirmed/im, 'bind reads the content at the tag wherever the package sits');
  });
}

test('TC101 verifies REQ34: a tag that is not in the repository of record or that resolves elsewhere, and protection observed for another repository, are FAIL; a missing repository of record or observation is UNKNOWN; nothing is delivered', context => {
  const { work, top, release, ship, file } = delivery(context, 'inside');
  const tag = release.ref.replace('refs/tags/', '');
  const refusals: [string, string[], Record<string, unknown>, RegExp][] = [
    ['an authorization naming another commit than the tag', release.args, { sourceRevision: git(top, 'rev-parse', 'HEAD') }, /tag/],
    ['no repository of record', release.args.filter((_, i, a) => a[i] !== '--remote' && a[i - 1] !== '--remote'), {}, /--remote/],
    ['no tag-protection observation', release.args.filter((_, i, a) => a[i] !== '--tag-protection' && a[i - 1] !== '--tag-protection'), {}, /--tag-protection/],
    ['an observation of another repository', [...release.args.slice(0, 4), '--tag-protection', file('observation', observation(join(work, 'elsewhere.git'), release.ref))], {}, /another|not of the repository of record/],
  ];
  const outcomes: string[] = [];
  for (const [why, args, authorization, reason] of refusals) {
    const { result, delivered } = ship(args, authorization);
    assert.notEqual(result.status, 0, `${why} is refused`);
    assert.match(result.stderr + result.stdout, /release tag gate/, `${why}: the gate refuses`);
    assert.match(result.stderr + result.stdout, reason, `${why}: the reason is named`);
    assert.deepEqual(delivered, [], `${why}: nothing is delivered`);
    outcomes.push(resultOf(result).outcome);
  }
  assert.deepEqual(outcomes, ['FAIL', 'UNKNOWN', 'UNKNOWN', 'FAIL']);
  git(release.remote, 'tag', '-d', tag);
  const absent = ship();
  assert.notEqual(absent.result.status, 0, 'a tag only the local clone has is refused');
  assert.ok((absent.result.stderr + absent.result.stdout).includes(tag), 'the refusal names the tag');
  assert.deepEqual(absent.delivered, []);
});

// Review of #5315: evidence git cannot give, because git cannot be started, is UNKNOWN and never an ERROR, and a contradiction
// established without git is still FAIL. The gate and the shared export helper are called in process with no git on the PATH.
test('TC101 verifies REQ34: when git cannot be run the gate is UNKNOWN and says so, a contradiction is still FAIL, and the content export is unavailable, never an error', async context => {
  const { receipt, release, file } = delivery(context, 'inside');
  const contradicted = file('observation', observation(release.remote, release.ref, { bypassActors: [{ actor: 'admin' }] }));
  const path = process.env.PATH;
  process.env.PATH = mkdtempSync(join(tmpdir(), 'no-git-'));
  try {
    const input = { repository: release.repository, remote: release.remote, tagProtection: release.tagProtection };
    const unknown = await releaseGate(receipt, { sourceRevision: release.sourceRevision }, input);
    assert.equal(unknown.outcome, 'UNKNOWN', String(unknown.detail?.report));
    assert.match(String(unknown.detail?.report), /git cannot be run/);
    const failed = await releaseGate(receipt, { sourceRevision: release.sourceRevision }, { ...input, tagProtection: contradicted });
    assert.equal(failed.outcome, 'FAIL', 'FAIL takes precedence over the evidence git could not give');
    assert.match(String(failed.detail?.report), /bypass actor/);
    assert.match(String(failed.detail?.report), /git cannot be run/, 'and the missing evidence is still named');
    const exported = await identityAt(release.repository, release.sourceRevision, receipt.identity);
    assert.ok(exported.unavailable && !exported.discrepancy, JSON.stringify(exported));
  } finally {
    process.env.PATH = path;
  }
});
