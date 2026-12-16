#!/usr/bin/env bash
# A hint, never a gate (engineering/CHG58): what a delivery touches is checked for newer dependencies and old action pins.
#   outdated-hint.sh <root> <changed-paths-file>
# Touched packages/<name> with a package.json: each declared dependency (not @kaihacksai/kaal-*) is asked once, `npm view <dep> version --json`,
# and compared as a version with the installed one (package-lock.json, else an exact pin). Touched workflow or action sources under
# engineering/13-source/github: each `uses: <owner>/<repo>@<sha> # <version>` is proven (the tag resolves to the pin) and compared with the latest release.
# Lines: `hint: <name>: <dep> <installed> -> <latest>`, `hint: <name>: up to date (<n> dependencies checked)` only when every answer is complete,
# `hint: <name>: <dep> UNKNOWN (<why>)` for everything that cannot be established. Lines also go to the job summary. Exit 0; 1 only for a usage error.
set -u
if [ "$#" -ne 2 ]; then echo "usage: outdated-hint.sh <root> <changed-paths-file>" >&2; exit 1; fi
[ -d "$1" ] && [ -f "$2" ] || { echo "usage: outdated-hint.sh <root> <changed-paths-file> (root or list not found)" >&2; exit 1; }
if ! command -v node >/dev/null 2>&1; then echo 'hint: UNKNOWN (the reader could not run)'; exit 0; fi
node - "$1" "$2" <<'JS' || echo 'hint: UNKNOWN (the reader could not run)'
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [root, list] = process.argv.slice(2);
const changed = fs.readFileSync(list, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const lines = [];
const VER = /^v?\d+(\.\d+){0,2}([-+][0-9A-Za-z.-]+)?$/;
const parse = (v) => { const m = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?/.exec(v); return m ? { n: [+m[1], +(m[2] ?? 0), +(m[3] ?? 0)], pre: m[4] ? m[4].split('.') : null } : null; };
// semantic version order: numeric prerelease identifiers compare as numbers, a release is newer than its prereleases (CHG58 amendment 2)
const cmpId = (a, b) => { const na = /^\d+$/.test(a), nb = /^\d+$/.test(b); if (na && nb) return Math.sign(+a - +b); if (na) return -1; if (nb) return 1; return a < b ? -1 : a > b ? 1 : 0; };
const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (a.n[i] !== b.n[i]) return a.n[i] < b.n[i] ? -1 : 1; if (!a.pre && !b.pre) return 0; if (!a.pre) return 1; if (!b.pre) return -1; for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) { if (i >= a.pre.length) return -1; if (i >= b.pre.length) return 1; const c = cmpId(a.pre[i], b.pre[i]); if (c) return c; } return 0; };
const run = (cmd, args) => { const r = cp.spawnSync(cmd, args, { encoding: 'utf8', cwd: root }); return r; };
const unknown = (name, what, why) => lines.push(`hint: ${name}: ${what} UNKNOWN (${why})`);

const pkgs = [...new Set(changed.map((p) => /^packages\/([^/]+)\//.exec(p)?.[1]).filter(Boolean))].filter((n) => fs.existsSync(path.join(root, 'packages', n, 'package.json')));
const wfs = [...new Set(changed.filter((p) => /^engineering\/13-source\/github\/(workflows|actions)\/.*\.ya?ml$/.test(p)))].filter((p) => fs.existsSync(path.join(root, p)));

for (const n of pkgs) {
  const dir = path.join(root, 'packages', n);
  let m; try { m = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')); } catch { unknown(n, 'package.json', 'unreadable'); continue; }
  let lock = null; try { lock = JSON.parse(fs.readFileSync(path.join(dir, 'package-lock.json'), 'utf8')); } catch { /* no lockfile */ }
  const declared = { ...(m.dependencies ?? {}), ...(m.devDependencies ?? {}) };
  const deps = Object.keys(declared).filter((d) => !d.startsWith('@kaihacksai/kaal-')).sort();
  let complete = true, outdated = false;
  for (const d of deps) {
    const r = run('npm', ['view', d, 'version', '--json']);
    let latest = null, why = null;
    if (r.error || r.status !== 0) why = `the registry did not answer (exit ${r.status})`;
    else { try { const v = JSON.parse(r.stdout); if (typeof v === 'string' && VER.test(v)) latest = v; else why = 'the registry answer is not a version'; } catch { why = 'the registry answer is not readable'; } }
    if (!latest) { unknown(n, d, why); complete = false; continue; }
    let installed = lock?.packages?.['node_modules/' + d]?.version;
    if (typeof installed !== 'string' || !VER.test(installed)) { const pin = declared[d]; installed = typeof pin === 'string' && /^\d+\.\d+\.\d+([-+][0-9A-Za-z.-]+)?$/.test(pin) ? pin : null; }
    if (!installed) { unknown(n, d, 'the installed version cannot be established: no lockfile entry and no exact pin'); complete = false; continue; }
    if (cmp(parse(installed), parse(latest)) < 0) { lines.push(`hint: ${n}: ${d} ${installed} -> ${latest}`); outdated = true; }
  }
  if (complete && !outdated) lines.push(`hint: ${n}: up to date (${deps.length} dependencies checked)`);
}

for (const f of wfs) {
  const text = fs.readFileSync(path.join(root, f), 'utf8');
  for (const line of text.split('\n')) {
    const u = /\buses:\s*([^\s#]+)(?:\s*#\s*(\S+))?/.exec(line); if (!u) continue;
    const [, ref, comment] = u;
    if (ref.startsWith('./') || ref.startsWith('docker://')) continue;
    const at = ref.indexOf('@'); const slug = (at < 0 ? ref : ref.slice(0, at)).split('/').slice(0, 2).join('/'); const sha = at < 0 ? '' : ref.slice(at + 1);
    if (!/^[0-9a-f]{40}$/.test(sha)) { unknown(f, slug, 'not pinned to a commit'); continue; }
    if (!comment) { unknown(f, slug, 'no version comment next to the pin'); continue; }
    const tag = run('gh', ['api', `repos/${slug}/commits/${comment}`, '--jq', '.sha']);
    if (tag.error || tag.status !== 0) { unknown(f, slug, `the tag ${comment} cannot be read`); continue; }
    if (tag.stdout.trim() !== sha) { unknown(f, slug, `the comment ${comment} does not match the pinned commit`); continue; }
    const rel = run('gh', ['api', `repos/${slug}/releases/latest`, '--jq', '.tag_name']);
    const latest = rel.stdout.trim();
    if (rel.error || rel.status !== 0 || !VER.test(latest)) { unknown(f, slug, 'the latest release cannot be read'); continue; }
    const a = parse(comment), b = parse(latest); if (!a || !b) { unknown(f, slug, 'a version cannot be read'); continue; }
    const majorOnly = /^v?\d+$/.test(comment);
    const old = majorOnly ? a.n[0] < b.n[0] : cmp(a, b) < 0;
    if (old) lines.push(`hint: ${f}: ${slug} ${comment} -> ${latest}`);
  }
}

if (!pkgs.length && !wfs.length) lines.push('hint: nothing to check (no package and no workflow source touched)');
const out = lines.join('\n') + '\n';
process.stdout.write(out);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
JS
