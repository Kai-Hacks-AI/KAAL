// Fixture of CHG39's Change Cases: it dies with the Change. A picked and packed package whose source folder is a git repository with
// the source commit M and a later delivering revision A, a bare repository of record, and the inputs Ship reads for the release tag.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { output } from '../../../11-requirements/fixtures/pick-pack.ts';
import { setup } from '../../../11-requirements/fixtures/source.ts';
import { fakeNpm } from '../../../11-requirements/fixtures/npmjs-double.ts';

export const PUBLISHER = { provider: 'github-actions', repository: 'Kai-Hacks-AI/KAAL', workflow: 'kaal-publishing.yml', ref: 'refs/heads/main' };
export const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgSign=false', '-c', 'tag.gpgSign=false', ...args], { cwd, encoding: 'utf8' }).trim();

type Tagging = 'lightweight' | 'annotated' | 'none' | 'local-only' | 'at-A';
// layout 'monorepo' puts the package at packages/kaal-x of a larger repository, as on main; changedAtA changes the package after M.
type Build = { tagging?: Tagging; changedAtM?: boolean; changedAtA?: 'shipped' | 'unshipped'; layout?: 'package' | 'monorepo' };

// One packed package per test (the tool is packed and installed once per test by setup); several repositories can be built from it.
export function packedPackage(context: any) {
  const env = setup(context);
  let count = 0;
  const pickAndPack = (changedAtM = false) => {
    const folder = `release-${++count}`;
    const picked = env.pick(folder);
    const source = join(env.work, folder);
    const receipt = output(env.command('pack', picked.handoff, '--tool-tarball', env.toolTarball));
    const receiptFile = join(env.work, `${folder}.pack.json`);
    writeFileSync(receiptFile, JSON.stringify(receipt, null, 2));
    return { source, receipt, receiptFile, changedAtM };
  };
  return {
    work: env.work,
    // The source folder becomes the repository: M holds the packed content (or other content), A follows it and carries the delivery.
    release(build: Build = {}) {
      const picked = pickAndPack();
      const { receipt, receiptFile } = picked;
      const root = build.layout === 'monorepo' ? `${picked.source}-repo` : picked.source;
      const source = build.layout === 'monorepo' ? join(root, 'packages', 'kaal-x') : root;
      if (build.layout === 'monorepo') { mkdirSync(source, { recursive: true }); cpSync(picked.source, source, { recursive: true }); writeFileSync(join(root, 'README.md'), 'repository\n'); }
      const tag = `${receipt.name}@${receipt.version}`;
      const original = readFileSync(join(source, 'index.js'), 'utf8');
      git(root, 'init', '-q', '-b', 'main');
      if (build.changedAtM) writeFileSync(join(source, 'index.js'), original + '// other content at M\n');
      git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'M');
      const M = git(root, 'rev-parse', 'HEAD');
      if (build.changedAtM) writeFileSync(join(source, 'index.js'), original);
      mkdirSync(join(source, '02-releases'), { recursive: true });
      writeFileSync(join(source, '02-releases', 'authorization.md'), 'the authorization is carried by A\n');
      if (build.changedAtA === 'shipped') writeFileSync(join(source, 'index.js'), original + '// changed after M\n');
      if (build.changedAtA === 'unshipped') writeFileSync(join(source, 'notes.md'), 'changed after M, not shipped\n');
      git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'A');
      const A = git(root, 'rev-parse', 'HEAD');
      const tagging = build.tagging ?? 'lightweight';
      if (tagging === 'lightweight') git(root, 'tag', tag, M);
      if (tagging === 'annotated') git(root, 'tag', '-a', '-m', 'release', tag, M);
      if (tagging === 'at-A') git(root, 'tag', tag, A);
      const record = join(env.work, `${root.split(/[\\/]/).pop()}.record.git`);
      git(env.work, 'clone', '-q', '--bare', root, record);
      if (tagging === 'local-only') git(root, 'tag', tag, M);
      return { root, source, receipt, receiptFile, tag, ref: `refs/tags/${tag}`, M, A, record };
    },
  };
}

// Engineering's observation of the live tag ruleset, bound to the repository of record (the same string Ship is given as --remote) and the tag ref.
export const observation = (r: { ref: string; record: string }, changes: Record<string, unknown> = {}) => ({
  outcome: 'PASS', repository: r.record, rulesetId: 28836930, target: 'tag', enforcement: 'active', covers: r.ref, rules: ['update', 'deletion', 'non_fast_forward'], bypassActors: [], ...changes,
});

type Release = ReturnType<ReturnType<typeof packedPackage>['release']>;
type Changes = { authorization?: Record<string, unknown>; repository?: string | null; remote?: string | null; tagProtection?: unknown; destination?: string };

// Ship's arguments with every other gate satisfied (as TC69 and TC85), so only the release tag and its protection decide.
// `null` leaves an input out; `tagProtection` as text is written as is.
export function shipArgs(work: string, r: Release, changes: Changes = {}) {
  const local = changes.destination !== undefined;
  const destination = local ? changes.destination! : 'http://127.0.0.1:9';
  const file = (name: string, value: unknown) => { const path = join(work, `${r.tag.replace(/[@/]/g, '_')}-${name}`); writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value)); return path; };
  // The default observation is of the repository of record actually given, so a test about --remote is not refused by the binding.
  const protection = changes.tagProtection === undefined ? observation({ ref: r.ref, record: changes.remote ?? r.record }) : changes.tagProtection;
  return [
    ...(local ? ['--destination', destination] : ['--registry', destination]), '--dist-tag', 'next',
    '--authorization', file('authorization.json', { name: r.receipt.name, version: r.receipt.version, integrity: r.receipt.tarballIntegrity, destination, distTag: 'next', sourceRevision: r.M, trustedPublisher: PUBLISHER, ...changes.authorization }),
    '--policy', file('policy.json', { destination, mechanism: local ? 'local' : 'npmjs', release: 'staged', protections: ['trusted-publisher'] }),
    '--protection', file('protection.json', { destination, protection: 'trusted-publisher', verified: true }),
    ...(changes.repository === null ? [] : ['--repository', changes.repository ?? r.source]),
    ...(changes.remote === null ? [] : ['--remote', changes.remote ?? r.record]),
    ...(protection === null ? [] : ['--tag-protection', file('tag-protection.json', protection)]),
  ];
}

export { fakeNpm };
