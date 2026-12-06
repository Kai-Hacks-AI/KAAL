// Authenticate as a declared GitHub App and create a release tag (HOSTS CHG3, REQ4 and REQ5).
// The key comes from the environment only, the token lives in memory only, and neither is ever printed. Erasable TypeScript syntax, Node 24 or later.
import { createSign } from 'node:crypto';
import { read, problems, type Declaration } from './declarations.ts';

export type Diagnostic = { code: string; message: string };
export type Outcome = 'PASS' | 'FAIL' | 'UNKNOWN';
export type Done = { outcome: Outcome; diagnostics: Diagnostic[]; detail?: unknown };

const PRODUCTION = 'https://api.github.com';
const loopback = (u: URL) => ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
const refuse = (code: string, message: string, outcome: Outcome = 'FAIL'): Done => ({ outcome, diagnostics: [{ code, message }] });

// What each declared ability needs on the installation: no more, no less.
const NEEDS: Record<string, { grants: Record<string, string>; token: Record<string, string> }> = {
  'create-release-tag': { grants: { contents: 'write', metadata: 'read' }, token: { contents: 'write' } },
};

function sameGrants(held: Record<string, string> | undefined, wanted: Record<string, string>): boolean {
  const keys = Object.keys(held ?? {});
  return keys.length === Object.keys(wanted).length && keys.every((k) => held![k] === wanted[k]);
}

function jwt(appId: number, key: string): string {
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iat: now - 60, exp: now + 540, iss: appId })}`;
  return `${body}.${createSign('RSA-SHA256').update(body).sign(key, 'base64url')}`;
}

// The consumer's own policy pattern, a ref glob where `*` stays inside one path segment.
export function matchesPattern(pattern: string, ref: string): boolean {
  if (!pattern.startsWith('refs/tags/')) return false;
  const source = pattern.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*');
  return new RegExp(`^${source}$`).test(ref);
}

export class Unreachable extends Error {
  override name = 'Unreachable';
}

class Refused extends Error {
  done: Done;
  constructor(done: Done) { super(done.diagnostics[0]?.message ?? 'refused'); this.done = done; }
}

async function call(origin: string, path: string, auth: string, init: { method?: string; body?: unknown } = {}): Promise<{ status: number; json: any }> {
  let res: Response;
  try {
    res = await fetch(origin + path, {
      method: init.method ?? 'GET',
      redirect: 'manual',
      headers: { authorization: auth, accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': 'kaal-hosts' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    // The reason is not carried on: it could name what was sent. Not reaching GitHub is an execution error of the command, not a finding.
    throw new Unreachable('GitHub could not be reached');
  }
  if (res.status >= 300 && res.status < 400) throw new Refused(refuse('redirect-refused', 'GitHub answered with a redirect, which is never followed, so no credential leaves for another origin'));
  const text = await res.text();
  let json: any; try { json = text ? JSON.parse(text) : undefined; } catch { /* not JSON */ }
  return { status: res.status, json };
}

export type CreateTagInput = { app: string; tag: string; sha: string; repo: string; pattern: string; declarations: string; api?: string; env?: Record<string, string | undefined> };

export async function createReleaseTag(input: CreateTagInput): Promise<Done> {
  const env = input.env ?? process.env;
  // 1. What is asked: the App, its ability and the consumer's pattern. Nothing is sent before these hold.
  let declared: Declaration | undefined;
  try { declared = read(input.declarations, input.app) as Declaration | undefined; } catch { declared = undefined; }
  if (!declared || problems(input.declarations, input.app).length > 0 || !declared.abilities.includes('create-release-tag')) return refuse('app-may-not-create-tags', `the App '${input.app}' is not declared with the ability create-release-tag`);
  if (declared.appId === null) return refuse('app-id-not-recorded', `the App id of '${input.app}' is not recorded yet`, 'UNKNOWN');
  if (!input.pattern) return refuse('no-pattern', 'no tag pattern was given, and HOSTS holds no list of names');
  if (!matchesPattern(input.pattern, `refs/tags/${input.tag}`)) return refuse('tag-outside-pattern', `the tag ${input.tag} is outside the given pattern`);
  const [owner, name, extra] = input.repo.split('/');
  if (!owner || !name || extra !== undefined) return refuse('repo-invalid', 'the repository must be given as owner/name');

  // 2. Where the credential may go, and which credential. The production key goes only to GitHub, a test key only to loopback.
  let origin: URL;
  try { origin = new URL(input.api ?? PRODUCTION); } catch { return refuse('api-origin-untrusted', 'the API origin is not a URL'); }
  const production = origin.origin === PRODUCTION;
  if (!production && !loopback(origin)) return refuse('api-origin-untrusted', 'the API origin is neither GitHub nor loopback');
  const productionKey = env.KAAL_APP_KEY || undefined;
  const testKey = env.KAAL_APP_KEY_TEST || undefined;
  if (!production && !testKey && productionKey) return refuse('production-key-on-test-origin', 'the production key is never used with a test origin');
  const key = (production ? productionKey : testKey)?.replace(/\\n/g, '\n');
  if (!key) return refuse('no-key', production ? 'KAAL_APP_KEY is not set' : 'KAAL_APP_KEY_TEST is not set', 'UNKNOWN');

  // 3. Prove who the App is, then what its installation holds, before any token exists.
  const need = NEEDS['create-release-tag'];
  const api = origin.origin;
  try {
    const bearer = `Bearer ${jwt(declared.appId, key)}`;
    // A status that establishes a negative is a finding (FAIL). Any other answer says nothing, so it is UNKNOWN and nothing is written.
    const unavailable = (what: string, status: number) => refuse('github-unavailable', `GitHub did not answer ${what} as expected (${status}), so nothing can be concluded`, 'UNKNOWN');
    const app = await call(api, '/app', bearer);
    if (app.status === 401 || app.status === 403) return refuse('app-authentication-refused', 'GitHub rejected the App credential');
    if (app.status !== 200) return unavailable('who the App is', app.status);
    if (app.json?.id !== declared.appId) return refuse('app-id-mismatch', `GitHub reports another App than the declared id ${declared.appId}`);
    const installation = await call(api, `/repos/${owner}/${name}/installation`, bearer);
    if (installation.status === 404) return refuse('installation-missing', `the App is not installed on ${input.repo}`);
    if (installation.status === 401 || installation.status === 403) return refuse('app-authentication-refused', 'GitHub refused the App access to its installation');
    if (installation.status !== 200) return unavailable('the installation', installation.status);
    if (installation.json?.app_id !== declared.appId) return refuse('app-id-mismatch', 'the installation belongs to another App');
    if (!sameGrants(installation.json?.permissions, need.grants)) return refuse('installation-too-wide', 'the installation holds other permissions than the declared ability needs');
    const minted = await call(api, `/app/installations/${installation.json.id}/access_tokens`, bearer, { method: 'POST', body: { repositories: [name], permissions: need.token } });
    if ([401, 403, 404, 422].includes(minted.status)) return refuse('token-refused', 'GitHub refused to issue an installation token');
    const token: string | undefined = minted.json?.token;
    if (minted.status !== 201 || !token) return unavailable('the installation token', minted.status);
    const auth = `Bearer ${token}`;

    // 4. Create the tag, once. An existing tag is never moved, deleted or recreated, and the write is never retried.
    const ref = `refs/tags/${input.tag}`;
    const existing = await call(api, `/repos/${owner}/${name}/git/ref/tags/${encodeURIComponent(input.tag)}`, auth);
    if (existing.status === 200) return refuse('tag-exists', `the tag ${input.tag} already exists`);
    if (existing.status !== 404) return refuse('tag-unreadable', 'GitHub did not say whether the tag exists, so nothing is written', 'UNKNOWN');
    const unconfirmed = () => refuse('tag-write-unconfirmed', `the write of ${input.tag} could not be confirmed: the tag may exist, and it is not retried`, 'UNKNOWN');
    let created: { status: number; json: any };
    try { created = await call(api, `/repos/${owner}/${name}/git/refs`, auth, { method: 'POST', body: { ref, sha: input.sha } }); }
    catch (e) { if (e instanceof Unreachable) return unconfirmed(); throw e; }
    if (created.status === 201) {
      // Reported as created only when GitHub returns the very ref and commit that were asked for.
      const answeredRef = created.json?.ref, answeredSha = created.json?.object?.sha;
      // A success answer that does not name a ref and a commit cannot be checked: it is malformed, so the outcome is UNKNOWN. Only an answer that names another ref or commit is an observed mismatch.
      if (typeof answeredRef !== 'string' || typeof answeredSha !== 'string') return refuse('tag-response-malformed', 'GitHub answered success without naming the ref and the commit, so the creation cannot be verified and the tag may exist', 'UNKNOWN');
      if (answeredRef !== ref || answeredSha !== input.sha) return refuse('tag-response-mismatch', 'GitHub answered with another ref or commit than the one asked for, so no creation is reported');
      return { outcome: 'PASS', diagnostics: [], detail: { tag: input.tag, sha: input.sha, repo: input.repo, created: true } };
    }
    if ([401, 403, 409, 422].includes(created.status)) return refuse('tag-refused', `GitHub refused to create the tag (${created.status})`);
    return unconfirmed();
  } catch (e) {
    if (e instanceof Refused) return e.done;
    throw e;
  }
}
