// Calls the library function `createReleaseTag` against the fake GitHub, through the public library only.
import { generateKeyPairSync } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createReleaseTag, Unreachable } from '@kaihacksai/kaal-hosts';
export const declared = fileURLToPath(new URL('./declared/', import.meta.url));
export const pem = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
export const pattern = 'refs/tags/@kaihacksai/kaal-*@*';
export const tag = '@kaihacksai/kaal-boots@0.0.1-rc.0';
export const sha = '0123456789abcdef0123456789abcdef01234567';
export const codes = (r) => r.diagnostics.map((d) => d.code);
export async function createTag(origin, args = {}) {
    // A test origin gets the test-only key (KAAL_APP_KEY_TEST). The production key (KAAL_APP_KEY) is set only when a Case sets it on purpose.
    const env = { KAAL_APP_KEY_TEST: args.key === null ? '' : (args.key ?? pem), KAAL_APP_KEY: args.productionKey ?? '' };
    try {
        const done = await createReleaseTag({ tag: args.tag ?? tag, app: args.app ?? 'releaser', sha, repo: 'o/r', pattern: args.pattern ?? pattern, declarations: declared, api: origin, env });
        return { ...done, text: JSON.stringify(done) };
    }
    catch (e) {
        if (!(e instanceof Unreachable))
            throw e;
        return { outcome: 'ERROR', diagnostics: [], text: String(e.message) };
    }
}
