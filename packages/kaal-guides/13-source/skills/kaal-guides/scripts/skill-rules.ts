// The rules of a valid Agent Skill, one test per rule. GUIDES owns the criteria; the subject is the Skill folder at
// KAAL_SKILL_LOCATION. Each test is named by its diagnostic code. A failed assertion is a rule violation; any other
// error is an execution failure. Run by `kaal-guides verify skill <location>` by path; it carries no discoverable name, so a plain
// `node --test` of the package does not pick it up (it needs a location). Run it directly with `node --test <this file>`.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { basename, isAbsolute, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';

const location = process.env.KAAL_SKILL_LOCATION;
if (!location) throw new Error('KAAL_SKILL_LOCATION is not set');
const root = resolve(location);
const isDir = (path: string): boolean => statSync(path, { throwIfNoEntry: false })?.isDirectory() === true;
if (!isDir(root)) throw new Error(`skill location does not exist: ${root}`);

// Real containment: the target, with every symlink resolved, lies inside the Skill folder (also resolved).
// A path that does not exist resolves through its nearest existing parent, so a missing target is judged by where it would land.
const realRoot = realpathSync(root);
const resolveReal = (path: string): string => {
  try { return realpathSync(path); } catch {
    const parent = resolve(path, '..');
    return parent === path ? path : resolve(resolveReal(parent), relative(parent, path));
  }
};
const inside = (path: string): boolean => { const rel = relative(realRoot, resolveReal(path)); return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel)); };

const evalsDir = resolve(root, 'evals');
type Evals = { evals?: { prompt?: unknown; files?: unknown }[] };
const readEvals = (): { json?: Evals; error?: Error } => {
  try {
    return { json: JSON.parse(readFileSync(resolve(evalsDir, 'evals.json'), 'utf8')) };
  } catch (error) {
    return { error: error as Error };
  }
};
const skillBody = (): string => (existsSync(resolve(root, 'SKILL.md')) ? readFileSync(resolve(root, 'SKILL.md'), 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '') : '');
const links = () => [...skillBody().matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)]
  .map((m) => ({ raw: m[1], target: m[1].split('#')[0].split('?')[0] }))
  .filter(({ target }) => target && !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith('//'))
  .map((l) => ({ ...l, path: resolve(root, l.target) }))
  .map((l) => ({ ...l, escapes: !inside(l.path) }));

test('NOT_CONFORMING', () => {
  const run = spawnSync('agentskills', ['validate', root], { encoding: 'utf8' });
  if (run.status !== 0 && run.status !== 1) throw new Error(`the upstream validator did not return a conformance result${run.error ? ': ' + run.error.message : ''}`);
  if (run.status === 1) process.stderr.write(run.stdout + run.stderr); // the upstream findings, only when it found something
  assert.ok(run.status === 0, 'the upstream validator found the skill non-conforming');
});

test('EVALS_LAYOUT', () => {
  if (!isDir(evalsDir)) return;
  const extra = readdirSync(evalsDir).filter((name) => name !== 'evals.json' && name !== 'files');
  assert.ok(extra.length === 0, 'evals/ holds only evals.json and files/ (definitions ship when present, results do not); found: ' + extra.join(', '));
});

test('EVALS_INVALID', () => {
  if (!isDir(evalsDir)) return;
  const { json, error } = readEvals();
  assert.ok(!error, `evals/evals.json cannot be read as JSON: ${error?.message}`);
  const list = json?.evals;
  assert.ok(Array.isArray(list) && list.length > 0 && list.every((e) => typeof e?.prompt === 'string' && e.prompt.trim()), 'evals/evals.json needs a non-empty "evals" array, each with a "prompt"');
});

test('EVAL_FILE_MISSING', () => {
  const { json } = isDir(evalsDir) ? readEvals() : {};
  const list = Array.isArray(json?.evals) ? json.evals : [];
  const missing = list.flatMap((e) => (Array.isArray(e?.files) ? e.files : []).filter((file) => typeof file !== 'string' || !inside(resolve(root, file)) || !existsSync(resolve(root, file))));
  assert.ok(missing.length === 0, 'evals name files that do not exist: ' + missing.join(', '));
});

test('LINK_ESCAPES', () => {
  const escaping = links().filter((l) => l.escapes).map((l) => l.raw);
  assert.ok(escaping.length === 0, 'links leave the Skill folder: ' + escaping.join(', '));
});

test('LINK_BROKEN', () => {
  const broken = links().filter((l) => !l.escapes && !existsSync(l.path)).map((l) => l.raw);
  assert.ok(broken.length === 0, 'link targets do not exist: ' + broken.join(', '));
});

// A Skill is self-contained (REQ20): no text file outside evals/ names another Skill's directory (`skills/<other>/`, also under
// .kaal, .claude or .agents), and no relative path in such a file climbs out of the Skill folder (SKILL.md links are LINK_ESCAPES').
// A dependency on another Skill is a named input work product, never a path into that Skill.
const TEXT = /\.(md|markdown|txt|json|ya?ml|[cm]?[jt]s|sh)$/i;
const textFiles = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = resolve(dir, entry.name);
  if (entry.isDirectory()) return entry.name === 'evals' || entry.name === 'node_modules' ? [] : textFiles(path);
  return entry.isFile() && TEXT.test(entry.name) ? [path] : [];
});
test('SKILL_REFERENCE', () => {
  const own = basename(realRoot);
  const found: string[] = [];
  for (const file of textFiles(root)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(?:^|[^A-Za-z0-9_.-])skills\/([A-Za-z0-9][A-Za-z0-9._-]*)\//g)) if (m[1] !== own) found.push(`${relative(root, file)} names skills/${m[1]}/`);
    // A relative path that climbs out of the Skill folder, in a script, a reference or a plain instruction. The Markdown links of
    // SKILL.md are LINK_ESCAPES' and are left out here, so one reference is one finding.
    const scanned = relative(root, file) === 'SKILL.md' ? text.replace(/\]\(\s*<?[^)\s>]+>?(?:\s+"[^"]*")?\s*\)/g, '](link)') : text;
    for (const m of scanned.matchAll(/(?:^|[\s"'`(\[=])((?:\.\.\/)+[^\s"'`)\]]*)/gm)) {
      if (!inside(resolve(file, '..', m[1].split('#')[0].split('?')[0]))) found.push(`${relative(root, file)} reaches out of the Skill: ${m[1]}`);
    }
  }
  assert.ok(found.length === 0, 'the Skill reaches outside itself (depend on another Skill by a named input work product, not by a path): ' + found.join('; '));
});

// The place is read from the path: <place>/skills/<name> under .kaal, .claude or .agents. Anywhere else only the general rules apply.
// The one place rule: the Skill folder sits directly under skills/, not nested deeper. Copies are never compared.
const PLACES = ['.kaal', '.claude', '.agents'];
test('PLACE_LAYOUT', () => {
  const parts = realRoot.split(sep);
  let at = -1;
  parts.forEach((part, index) => { if (PLACES.includes(part) && parts[index + 1] === 'skills') at = index; });
  if (at === -1) return;
  const below = parts.slice(at + 2);
  assert.ok(below.length === 1, `in ${parts[at]} the Skill folder is exactly ${parts[at]}/skills/<name>, directly under skills/; found ${parts[at]}/skills/${below.join('/')}`);
});
