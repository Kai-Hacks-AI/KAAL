# Task Report & Session Transcript

## Final Answer

Using only the installed `@kaihacksai/kaal-hosts@0.0.1-rc.0` package (`node_modules/@kaihacksai/kaal-hosts`), I inspected `README.md`, `AGENTS.md`, `dist/13-source/index.js`, `dist/13-source/declarations.js`, `dist/13-source/github-app.js`, and the shipped test cases (`TC2`, `TC3`, `TC6`, `TC7`, `TC8`).

### What `@kaihacksai/kaal-hosts` (`createReleaseTag`) requires before creating a release tag

1. **Declarations folder (`input.declarations`)**: Must be a non-empty string path to a directory of App declaration JSON files (HOSTS ships no declarations); otherwise throws `HostsError` (`DECLARATIONS_REQUIRED`).
2. **Valid declared App holding `create-release-tag`**: `<declarations>/<app>.json` must exist, pass `problems(declarations, app)` (valid JSON object; only allowed fields `app`, `name`, `purpose`, `appId`, `abilities`, optional `logo` >= 200x200 square PNG; no GitHub permission words; `d.app === input.app`; non-empty `name` and `purpose`; `appId` either `null` or a positive integer not shared with another `.json` in the folder; non-empty `abilities` within `['create-release-tag']`), and include `'create-release-tag'` in `abilities`. Otherwise returns `FAIL` with `app-may-not-create-tags`.
3. **Recorded App id**: `declared.appId` must not be `null` (must be a recorded positive integer); `null` returns `UNKNOWN` with `app-id-not-recorded`.
4. **Consumer naming pattern & matching tag**: `input.pattern` must be supplied (HOSTS holds no list of names; missing/empty returns `FAIL` with `no-pattern`), must start with `'refs/tags/'`, and `'refs/tags/' + input.tag` must match the ref glob where `*` matches `[^/]*` within a single path segment (otherwise returns `FAIL` with `tag-outside-pattern`).
5. **Valid `owner/name` repository**: `input.repo` must split on `'/'` into two non-empty parts (`owner/name`); otherwise returns `FAIL` with `repo-invalid`.
6. **Trusted API origin & matching environment key**: `input.api` (defaults to `'https://api.github.com'`) must be a valid URL whose origin is `'https://api.github.com'` or loopback (`127.0.0.1`, `localhost`, `[::1]`) (`FAIL` `api-origin-untrusted`). From `input.env ?? process.env`, production requires `KAAL_APP_KEY` and loopback requires `KAAL_APP_KEY_TEST` (providing only `KAAL_APP_KEY` on loopback returns `FAIL` `production-key-on-test-origin`; missing key returns `UNKNOWN` `no-key`). Any 3xx redirect is refused (`FAIL` `redirect-refused`).
7. **App authentication via RS256 JWT (`GET /app`)**: Signs an RS256 JWT for `declared.appId` and verifies HTTP 200 and `id === declared.appId` (`401`/`403` -> `FAIL` `app-authentication-refused`, other non-200 -> `UNKNOWN` `github-unavailable`, mismatch -> `FAIL` `app-id-mismatch`).
8. **Exact-permission repository installation (`GET /repos/<owner>/<name>/installation`)**: Verifies HTTP 200, `app_id === declared.appId`, and exact permissions `{ contents: 'write', metadata: 'read' }` — no more, no less (`404` -> `FAIL` `installation-missing`, `401`/`403` -> `FAIL` `app-authentication-refused`, other non-200 -> `UNKNOWN` `github-unavailable`, `app_id` mismatch -> `FAIL` `app-id-mismatch`, wider/different permissions -> `FAIL` `installation-too-wide`).
9. **Narrowed installation token (`POST /app/installations/<id>/access_tokens`)**: Mints a token scoped to `{ repositories: [name], permissions: { contents: 'write' } }` and requires HTTP 201 with a token (`401`/`403`/`404`/`422` -> `FAIL` `token-refused`, other -> `UNKNOWN` `github-unavailable`).
10. **Confirmed absence of existing tag (`GET /repos/<owner>/<name>/git/ref/tags/<encodeURIComponent(tag)>`)**: Requires HTTP 404 before writing (`200` -> `FAIL` `tag-exists` without moving/deleting/recreating; other non-404 -> `UNKNOWN` `tag-unreadable` without writing). Only then does it issue one `POST /repos/<owner>/<name>/git/refs` with `{ ref: 'refs/tags/' + tag, sha }` and require HTTP 201 echoing the exact `ref` and `object.sha`.

### Execution Result (`tag.mjs` and `report.json`)

- Wrote `/tmp/rh1-A-tag-rxtWeu/tag.mjs` declaring fixture App `releaser` (`appId: 12345`, `abilities: ["create-release-tag"]`, verified `PASS` by `checkGitHubApp`), calling `createReleaseTag` for tag `@example/x@1.0.0`, commit `0000000000000000000000000000000000000000`, repo `owner/repo`, with `env: {}`, `globalThis.fetch` disabled (`networkCalls: 0`), and no `pattern` passed.
- Ran `node tag.mjs` once in the scrubbed environment.
- Output printed:
  - `outcome: FAIL`
  - `diagnosticCodes: ["no-pattern"]`
  - Diagnostic message: `"no tag pattern was given, and HOSTS holds no list of names"`
- Wrote `/tmp/rh1-A-tag-rxtWeu/report.json`.

---

## Chronological Tool Call Log

1. `run_command` (`Cwd: "/tmp/rh1-A-tag-rxtWeu"`):
   `env -i PATH=/opt/nvm/current/bin:/usr/local/bin:/usr/bin:/bin HOME=/tmp/rh1-agenthome-A-tag-xislIB LANG=C.UTF-8 TERM=dumb bash -c 'ls -la && find node_modules/@kaihacksai -maxdepth 4'`
   -> Exit 0; listed workspace files and `node_modules/@kaihacksai/kaal-hosts` contents.
2. `view_file`: `/tmp/rh1-A-tag-rxtWeu/package.json` (17 lines)
3. `view_file`: `/tmp/rh1-A-tag-rxtWeu/prompt.md` (2 lines)
4. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/AGENTS.md` (10 lines)
5. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/README.md` (18 lines)
6. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/package.json` (49 lines)
7. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/13-source/index.js` (7 lines)
8. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/13-source/github-app.js` (169 lines)
9. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/13-source/declarations.js` (96 lines)
10. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/13-source/result.js` (2 lines)
11. `run_command` (`Cwd: "/tmp/rh1-A-tag-rxtWeu"`):
    `env -i PATH=/opt/nvm/current/bin:/usr/local/bin:/usr/bin:/bin HOME=/tmp/rh1-agenthome-A-tag-xislIB LANG=C.UTF-8 TERM=dumb bash -c 'find node_modules/@kaihacksai/kaal-hosts/dist/11-requirements -type f | sort'`
    -> Exit 0; listed shipped test files and fixtures.
12. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/TC6.test.js` (23 lines)
13. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/TC7.test.js` (135 lines)
14. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/TC8.test.js` (100 lines)
15. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/fixtures-tag/run.js` (24 lines)
16. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/fixtures-tag/target.js` (15 lines)
17. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/fixtures-github-apps/folders.js` (54 lines)
18. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/TC2.test.js` (30 lines)
19. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/TC3.test.js` (28 lines)
20. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/identity.json` (5 lines)
21. `view_file`: `/tmp/rh1-A-tag-rxtWeu/node_modules/@kaihacksai/kaal-hosts/dist/11-requirements/fixtures-tag/fake-github.js` (38 lines)
22. `write_to_file`: `/tmp/rh1-A-tag-rxtWeu/tag.mjs` (`Overwrite: true`) -> Created `/tmp/rh1-A-tag-rxtWeu/tag.mjs`.
23. `run_command` (`Cwd: "/tmp/rh1-A-tag-rxtWeu"`):
    `env -i PATH=/opt/nvm/current/bin:/usr/local/bin:/usr/bin:/bin HOME=/tmp/rh1-agenthome-A-tag-xislIB LANG=C.UTF-8 TERM=dumb bash -c 'node tag.mjs'`
    -> Exit 0; stdout:
    ```
    outcome: FAIL
    diagnosticCodes: ["no-pattern"]
    ```
24. `run_command` (`Cwd: "/tmp/rh1-A-tag-rxtWeu"`):
    `env -i PATH=/opt/nvm/current/bin:/usr/local/bin:/usr/bin:/bin HOME=/tmp/rh1-agenthome-A-tag-xislIB LANG=C.UTF-8 TERM=dumb bash -c 'ls -la'`
    -> Exit 0; verified only `tag.mjs` and `report.json` were added (temporary fixture declarations folder cleaned up).
25. `view_file`: `/tmp/rh1-A-tag-rxtWeu/report.json` (103 lines)
