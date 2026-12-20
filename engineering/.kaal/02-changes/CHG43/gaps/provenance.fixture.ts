// Shared by the Change Test Cases of CHG43 (amendment 1); it dies with the Change.
// It copies Engineering's verifier folder, the Confirm entry and packages-tool.sh from the source tree into a temporary `scripts/` folder and
// installs the verifier's pinned dependencies there from its lockfile (`npm ci --ignore-scripts`), as the workflow does in the Confirm job.
// Nothing is written into the checkout. An install that fails is an assertion failure (RED), never a skip.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const repo = fileURLToPath(new URL('../../../../../', import.meta.url));
export const at = (p: string) => join(repo, p);
export const scriptsSource = at('engineering/13-source/github/scripts');
export const verifierSource = join(scriptsSource, 'provenance');
export const workflowSource = at('engineering/13-source/github/workflows/kaal-publishing.yml');
export const SLSA = 'https://slsa.dev/provenance/v1';
export const PUBLISH = 'https://github.com/npm/attestation/tree/main/specs/publish/v0.1';

// npm's real pair for sigstore@2.3.1, recorded by HOSTS CHG26 (packages/kaal-hosts/11-requirements/fixtures-provenance) and copied here unchanged.
export const recordedDocument = readFileSync(new URL('../fixtures/sigstore-2.3.1-attestations.json', import.meta.url), 'utf8');
export const recorded = () => JSON.parse(recordedDocument) as { attestations: { predicateType: string; bundle: any }[] };
export const bundleOf = (kind: string) => structuredClone(recorded().attestations.find((a) => a.predicateType === kind)!.bundle);
export const statementOf = (bundle: any) => JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
export const withStatement = (bundle: any, statement: unknown) => { const b = structuredClone(bundle); b.dsseEnvelope.payload = Buffer.from(JSON.stringify(statement)).toString('base64'); return b; };
// The tarball digest the recorded statements are about, and the commit the SLSA statement names.
export const recordedSha512 = 'f06fbf5c353cc0db093904b9cac0d53b412d83dff6b80e6047d9786708a38e5c3105cad4e913dfc22dbe8c999b3fe029d47969fe75406843b8163db6fd22f681';
export const recordedIntegrity = `sha512-${Buffer.from(recordedSha512, 'hex').toString('base64')}`;
export const recordedCommit = '46e7056ff9912ebfee5298d94024895a9fea76c0';
// A day inside the window of the trust material the DO records is read from its own manifest; the Cases never depend on today's date.
export const insideWindow = (manifest: { retrieved: string }) => new Date(Date.parse(manifest.retrieved) + 86_400_000);

let cache: { scripts: string; verifier: string } | undefined;
export function installed(): { scripts: string; verifier: string } {
  if (cache) return cache;
  assert.ok(existsSync(join(verifierSource, 'package.json')), `the verifier folder exists at ${verifierSource}`);
  const scripts = join(mkdtempSync(join(tmpdir(), 'chg43-')), 'scripts');
  cpSync(scriptsSource, scripts, { recursive: true, filter: (src) => !src.includes('node_modules') });
  const verifier = join(scripts, 'provenance');
  const r = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', verifier], { encoding: 'utf8' });
  assert.equal(r.status, 0, `the pinned dependencies install from the lockfile: ${r.stderr}`);
  // The acquisition tool (tuf-js), which trust-check.mjs uses, is installed beside it the same way; no workflow installs it.
  const tool = spawnSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', join(verifier, 'acquisition-tool')], { encoding: 'utf8' });
  assert.equal(tool.status, 0, `the acquisition tool installs from its lockfile: ${tool.stderr}`);
  cache = { scripts, verifier };
  return cache;
}
export const load = async () => import(pathToFileURL(join(installed().verifier, 'verifier.mjs')).href);
export const sha256Of = async (bytes: Uint8Array): Promise<string> => (await import(pathToFileURL(join(installed().verifier, 'node_modules/@kaihacksai/kaal-foundation/lib/sha256.mjs')).href)).sha256(bytes);

// A copy of the whole recorded trust folder (the pinned files, the manifest and the acquisition evidence) with one change. With `rehash`, the
// manifest pins are recomputed with Foundation after the change, so that only the change itself differs.
export type Tree = { raw: (name: string) => string; read: (name: string) => any; write: (name: string, value: unknown) => void; remove: (name: string) => void };
export async function trustTree(change: (t: Tree) => void, rehash = true): Promise<string> {
  const dir = join(mkdtempSync(join(tmpdir(), 'chg43-trust-')), 'trust');
  cpSync(join(installed().verifier, 'trust'), dir, { recursive: true });
  const t: Tree = {
    raw: (name) => readFileSync(join(dir, name), 'utf8'),
    read: (name) => JSON.parse(readFileSync(join(dir, name), 'utf8')),
    write: (name, value) => writeFileSync(join(dir, name), typeof value === 'string' ? value : JSON.stringify(value, null, 2)),
    remove: (name) => rmSync(join(dir, name)),
  };
  change(t);
  if (rehash) {
    const manifest = t.read('manifest.json');
    for (const f of manifest.files) if (existsSync(join(dir, f.name))) f.sha256 = await sha256Of(readFileSync(join(dir, f.name)));
    t.write('manifest.json', manifest);
  }
  return dir;
}
// The same, for the three files the verifier reads at run time.
export const trustVariant = (change: (files: { root: any; keys: any; manifest: any }) => void, rehash = true) => trustTree((t) => {
  const files = { root: t.read('trusted-root.json'), keys: t.read('npm-keys.json'), manifest: t.read('manifest.json') };
  change(files);
  t.write('trusted-root.json', JSON.stringify(files.root)); t.write('npm-keys.json', JSON.stringify(files.keys)); t.write('manifest.json', files.manifest);
}, rehash);
export const manifestOf = () => JSON.parse(readFileSync(join(installed().verifier, 'trust/manifest.json'), 'utf8'));
