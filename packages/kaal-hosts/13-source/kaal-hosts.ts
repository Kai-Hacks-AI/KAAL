// kaal-hosts: GitHub App declarations and the Publisher identity (CHG2), authentication and release tag creation (CHG3) and running a command line (CHG4).
// Every command prints one result as the SHARES contract defines and answers help. Erasable TypeScript syntax, Node 24 or later.
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize, type Diagnostic } from '@kaihacksai/kaal-shares';
import { defaultDeclarations, problems, read, type Declaration } from './declarations.ts';
import { readDestination, retrieveDestination } from './destination.ts';
import { createReleaseTag } from './github-app.ts';
import { hostFacts } from './host.ts';
import { InvalidInvocation, runCommand } from './run-command.ts';

const TOOL = 'kaal-hosts';
const helps = {
  top: { command: TOOL, purpose: 'GitHub Apps, the Publisher and command lines, the same on every OS', usage: `${TOOL} github-app check <app> | github-app create-tag <tag> ... | publisher identity | destination read|retrieve <id> <name> <version> | host | run --cwd <folder> -- <command line>` },
  check: { command: `${TOOL} github-app check`, purpose: 'verify the declaration of a GitHub App', usage: `${TOOL} github-app check <app> [--declarations <dir>]` },
  create: { command: `${TOOL} github-app create-tag`, purpose: 'create a release tag as a declared App that may', usage: `${TOOL} github-app create-tag <tag> --app <app> --sha <commit> --repo <owner/name> --pattern <refs/tags/...> [--declarations <dir>]`, examples: [`${TOOL} github-app create-tag @kaihacksai/kaal-boots@0.0.1-rc.0 --app publisher --sha <commit> --repo Kai-Hacks-AI/KAAL --pattern 'refs/tags/@kaihacksai/kaal-*@*'`] },
  identity: { command: `${TOOL} publisher identity`, purpose: 'report the identity of the Publisher, the one App that may create release tags', usage: `${TOOL} publisher identity [--declarations <dir>]` },
  read: { command: `${TOOL} destination read`, purpose: 'observe what a distribution destination holds for a name and version (read only)', usage: `${TOOL} destination read <destination> <name> <version> [--registry <url>]`, examples: [`${TOOL} destination read npmjs @kaihacksai/kaal-boots 0.0.1-rc.0`] },
  retrieve: { command: `${TOOL} destination retrieve`, purpose: 'fetch the bytes a distribution destination holds and report the integrity computed on them (read only)', usage: `${TOOL} destination retrieve <destination> <name> <version> --out <folder> [--registry <url>]` },
  host: { command: `${TOOL} host`, purpose: 'report what holds on this host, each fact established by trying it', usage: `${TOOL} host` },
  run: { command: `${TOOL} run`, purpose: 'run a command line in a folder, the same on every OS', usage: `${TOOL} run --cwd <folder> -- <command line>`, examples: [`${TOOL} run --cwd . -- node --version`] },
};

const args = process.argv.slice(2);
const [group, verb, ...rest] = args;
const option = (name: string, from: string[] = rest) => { const i = from.indexOf(name); return i >= 0 ? from[i + 1] : undefined; };
const usageError = (message: string, tool = TOOL) => createResult({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] });
const completed = (tool: string, outcome: string, diagnostics: Diagnostic[] = [], detail?: unknown, evidence?: { complete?: boolean }) => createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics, detail, evidence });

async function main() {
  // `help` is a help request first or last, after any command.
  const own = args.includes('--') ? args.slice(0, args.indexOf('--')) : args; // what follows `--` is a command line, never HOSTS' own words
  if (isHelpRequest(own) || isHelpRequest(own.slice(-1))) {
    const kind = group === 'destination' ? (verb === 'retrieve' ? helps.retrieve : helps.read) : args.includes('create-tag') ? helps.create : args.includes('identity') ? helps.identity : args.includes('check') ? helps.check : group === 'run' ? helps.run : group === 'host' ? helps.host : helps.top;
    process.stdout.write(helpText(kind));
    return undefined;
  }
  const dir = option('--declarations') ?? defaultDeclarations;

  if (group === 'github-app' && verb === 'check') {
    const app = rest[0];
    if (!app || app.startsWith('--')) return usageError(`usage: ${helps.check.usage}`, helps.check.command);
    const found = problems(dir, app);
    return found.length === 0
      ? completed(helps.check.command, 'PASS', [{ code: 'verified', message: `verified: ${app}` }])
      : completed(helps.check.command, 'FAIL', [{ code: 'failed', message: `failed: ${app}` }, ...found.map((message) => ({ code: 'declaration-problem', message }))]);
  }

  if (group === 'publisher' && verb === 'identity') {
    const found = problems(dir, 'publisher');
    if (found.length > 0) return completed(helps.identity.command, 'FAIL', [{ code: 'failed', message: 'failed: publisher' }, ...found.map((message) => ({ code: 'declaration-problem', message }))]);
    const d = read(dir, 'publisher') as Declaration;
    const report = { schema: 'kaal-hosts/publisher-identity@1', app: d.app, name: d.name, appId: d.appId, abilities: d.abilities,
      bypassActor: d.appId === null ? null : { actor_id: d.appId, actor_type: 'Integration', bypass_mode: 'always' } };
    // The report states the declaration, so it is complete: an unrecorded App id is reported as null with a diagnostic, and the command passes (REQ3). An operation that needs the id (create-tag) answers UNKNOWN on its own.
    return completed(helps.identity.command, 'PASS', d.appId === null ? [{ code: 'app-id-not-recorded', message: 'the Owner has not recorded the Publisher App id' }] : [], report);
  }

  if (group === 'github-app' && verb === 'create-tag') {
    const tag = rest[0];
    const app = option('--app'), sha = option('--sha'), repo = option('--repo'), pattern = option('--pattern');
    if (!tag || tag.startsWith('--') || !app || !sha || !repo || pattern === undefined) return usageError(`usage: ${helps.create.usage}`, helps.create.command);
    const done = await createReleaseTag({ app, tag, sha, repo, pattern, declarations: dir, api: option('--api') });
    return completed(helps.create.command, done.outcome, done.diagnostics, done.detail);
  }

  if (group === 'destination' && (verb === 'read' || verb === 'retrieve')) {
    const h = verb === 'read' ? helps.read : helps.retrieve;
    const [destination, name, version] = rest;
    const out = option('--out');
    if (!destination || !name || !version || [destination, name, version].some((a) => a.startsWith('--')) || (verb === 'retrieve' && !out)) return usageError(`usage: ${h.usage}`, h.command);
    const done = verb === 'read' ? await readDestination({ destination, name, version, registry: option('--registry') }) : await retrieveDestination({ destination, name, version, registry: option('--registry'), out: out! });
    return completed(h.command, done.outcome, done.diagnostics, done.detail);
  }

  if (group === 'host') {
    const facts = await hostFacts();
    const unknown = facts.filter((f) => f.state === 'unknown');
    // Host evidence that is incomplete is UNKNOWN, never a pass.
    return completed(helps.host.command, 'PASS', unknown.map((f) => ({ code: 'fact-unknown', message: `${f.fact} could not be established on this host` })), { facts }, { complete: unknown.length === 0 });
  }

  if (group === 'run') {
    const all = [verb, ...rest].filter((a): a is string => a !== undefined);
    const at = all.indexOf('--');
    const cwd = option('--cwd', at >= 0 ? all.slice(0, at) : all);
    if (cwd === undefined || at < 0) return usageError(`usage: ${helps.run.usage}`, helps.run.command);
    try { return completed(helps.run.command, 'PASS', [], await runCommand({ commandLine: all.slice(at + 1).join(' '), cwd })); }
    catch (e) {
      if (!(e instanceof InvalidInvocation)) throw e;
      return createResult({ tool: helps.run.command, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'INVALID_INVOCATION', message: e.message }] });
    }
  }

  return usageError(args.length === 0 ? `no command given; try ${TOOL} help` : `unknown command ${args.join(' ')}; try ${TOOL} help`);
}

try {
  const result = await main();
  if (result) { process.stdout.write(serialize(result) + '\n'); process.exitCode = exitCodeOf(result); }
} catch (e) {
  const result = createResult({ tool: TOOL, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'FAULT', message: e instanceof Error ? e.message : 'HOSTS failed' }] });
  process.stdout.write(serialize(result) + '\n');
  process.exitCode = exitCodeOf(result);
}
