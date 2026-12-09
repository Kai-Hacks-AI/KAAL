/*---
id: TC56
guid: d4c8e194-7b8f-4d99-882d-eea4b1bb6fb5
verifies: [dd0dab4e-3d9f-4f7c-91b7-a22180be2be8]
---*/
// REQ12, through the Case files only: the label a Case carries is true. A Case that touches the operating system, GitHub or npmjs says so and says what it supports, a Case that touches neither says nothing, and a Case that supports the real thing imports no fake and hard-wires no endpoint.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = new URL('./', import.meta.url);
const cases = readdirSync(dir).filter((n) => /^TC\d+\.test\.ts$/.test(n)).map((name) => ({ name, source: readFileSync(new URL(name, dir), 'utf8').replaceAll('\r\n', '\n') }));
const header = (source: string) => /^\/\*---\n([\s\S]*?)\n---\*\//.exec(source)?.[1] ?? '';
const abstraction = (source: string) => /^hosts:\n  abstraction: (\S+)$/m.exec(header(source))?.[1];
const target = (source: string) => /^target: \[(.*)\]$/m.exec(header(source))?.[1]?.split(',').map((s) => s.trim());
const osApi = /\b(observeHost|hostFacts|runCommand|appendLineOnce|ensureDirectory|packageResource|pathKind|placeTree|readText|realPath|relativeLink|resolveWorkspacePath|sameTree|withLock|installedPackagePath|runArgv|runNode|npmEntry|makeTempDir|systemTempDir|removeTree|moveEntry|makeLink|inspectPath|listArchive|extractArchive|gitResolve|gitTagsAt|gitExport)\b|fixtures-run\//;
const githubApi = /\bcreateReleaseTag\b|fixtures-tag\//;
const npmjsApi = /\b(viewPackage|fetchTarball|npmPack|stagePublish)\b|fixtures-npmjs\//;

test('TC56 verifies REQ12: hosts abstraction and target are declared together, with values HOSTS knows', () => {
  for (const { name, source } of cases) {
    const [a, t] = [abstraction(source), target(source)];
    assert.equal(a === undefined, t === undefined, `${name} declares both hosts: abstraction and target, or neither`);
    if (a !== undefined) assert.ok(a === 'os' || a === 'github' || a === 'npmjs', `${name} declares os, github or npmjs`);
    if (t !== undefined) assert.ok(t.length > 0 && t.every((v) => v === 'fake' || v === 'real'), `${name} declares target as fake and/or real`);
  }
});

test('TC56 verifies REQ12: a Case that touches the operating system or GitHub declares it, so the label cannot be left out', () => {
  for (const { name, source } of cases) {
    const code = source.slice(header(source).length);
    if (name === 'TC56.test.ts') continue;
    if (osApi.test(code) && !githubApi.test(code)) assert.equal(abstraction(source), 'os', `${name} touches the operating system`);
    if (githubApi.test(code)) assert.equal(abstraction(source), 'github', `${name} touches GitHub`);
    if (npmjsApi.test(code)) assert.equal(abstraction(source), 'npmjs', `${name} touches npmjs`);
  }
});

test('TC56 verifies REQ12: a Case that supports the real target imports no fake and hard-wires no endpoint', () => {
  for (const { name, source } of cases) {
    if (!target(source)?.includes('real')) continue;
    assert.doesNotMatch(source, /from '\.\/fixtures-[\w-]+\/fake-/, `${name} supports real and imports a fake`);
    assert.doesNotMatch(source, /https?:\/\/(127\.0\.0\.1|localhost)/, `${name} supports real and hard-wires an endpoint`);
  }
});
