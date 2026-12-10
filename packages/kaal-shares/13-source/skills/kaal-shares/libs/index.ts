// The common KAAL command contract. Independent: no capability package, no OS, no Git or GitHub.

export const SCHEMA = 'kaal-shares/result@1';

export type Outcome = 'PASS' | 'FAIL' | 'UNKNOWN';
export type Kind = 'deterministic' | 'judgement';
export type Execution = 'COMPLETED' | 'ERROR';
export type Diagnostic = { code: string; message: string };
export type Evidence = { valid?: boolean; complete?: boolean };

export type ResultInput = {
  tool: string;
  kind: Kind;
  execution: Execution;
  outcome?: string;
  conclusion?: string;
  evidence?: Evidence;
  diagnostics?: Diagnostic[];
  detail?: unknown;
};

export type Result = {
  schema: typeof SCHEMA;
  tool: string;
  kind: Kind;
  execution: Execution;
  outcome?: Outcome;
  conclusion?: string;
  diagnostics: Diagnostic[];
  detail?: unknown;
};

const OUTCOMES: readonly string[] = ['PASS', 'FAIL', 'UNKNOWN'];

// The producing capability decides whether its evidence is valid and complete and declares it in `evidence`.
// SHARES never judges domain evidence; it only refuses to make a conclusive outcome out of evidence declared otherwise.
export function createResult(input: ResultInput): Result {
  const diagnostics: Diagnostic[] = (input.diagnostics ?? []).map((d) => ({ code: String(d.code), message: String(d.message) }));
  let execution = input.execution;
  if (execution === 'COMPLETED' && input.kind === 'judgement' && (typeof input.conclusion !== 'string' || input.conclusion === '')) {
    execution = 'ERROR';
    diagnostics.push({ code: 'CONCLUSION_MISSING', message: 'a completed judgement needs a conclusion, so the execution is recorded as ERROR' });
  }
  const result: Result = { schema: SCHEMA, tool: input.tool, kind: input.kind, execution, diagnostics };
  if (execution === 'COMPLETED') {
    if (input.kind === 'judgement') {
      result.conclusion = input.conclusion;
    } else {
      let outcome: Outcome = 'UNKNOWN';
      if (input.outcome !== undefined && OUTCOMES.includes(input.outcome)) outcome = input.outcome as Outcome;
      else diagnostics.push({ code: 'OUTCOME_UNRECOGNISED', message: 'no recognised outcome was given, so the outcome is UNKNOWN' });
      if (outcome !== 'UNKNOWN' && input.evidence?.valid === false) {
        outcome = 'UNKNOWN';
        diagnostics.push({ code: 'EVIDENCE_INVALID', message: 'the producing capability declared its evidence invalid, so the outcome is UNKNOWN' });
      } else if (outcome !== 'UNKNOWN' && input.evidence?.complete === false) {
        outcome = 'UNKNOWN';
        diagnostics.push({ code: 'EVIDENCE_INCOMPLETE', message: 'the producing capability declared its evidence incomplete, so the outcome is UNKNOWN' });
      }
      result.outcome = outcome;
    }
  }
  if (input.detail !== undefined) result.detail = input.detail;
  return result;
}

export function exitCodeOf(result: unknown): number {
  if (problemsOf(result).length > 0) return 3;
  const r = result as Result;
  if (r.execution !== 'COMPLETED') return 3;
  if (r.kind === 'judgement') return 0;
  return r.outcome === 'PASS' ? 0 : r.outcome === 'FAIL' ? 1 : r.outcome === 'UNKNOWN' ? 2 : 3;
}

// An exit code alone cannot say PASS: a completed judgement also exits 0, so the kind is required.
export function outcomeOfExit(code: number, kind?: string): Outcome | 'COMPLETED' | 'ERROR' {
  if (kind === 'deterministic') return code === 0 ? 'PASS' : code === 1 ? 'FAIL' : code === 2 ? 'UNKNOWN' : 'ERROR';
  if (kind === 'judgement') return code === 0 ? 'COMPLETED' : 'ERROR';
  return 'ERROR';
}

export function serialize(result: Result): string {
  return JSON.stringify(result);
}

// Why a value is not a conforming result. An empty list means it conforms; unknown extra fields are ignored.
export function problemsOf(value: unknown): string[] {
  const r = value as Record<string, unknown> | null;
  if (!r || typeof r !== 'object' || Array.isArray(r)) return ['the result is not an object'];
  const out: string[] = [];
  if (r.schema !== SCHEMA) out.push(`schema is not ${SCHEMA}`);
  if (typeof r.tool !== 'string' || r.tool === '') out.push('tool is missing');
  if (r.kind !== 'deterministic' && r.kind !== 'judgement') out.push('kind is neither deterministic nor judgement');
  if (r.execution !== 'COMPLETED' && r.execution !== 'ERROR') out.push('execution is neither COMPLETED nor ERROR');
  if (r.kind === 'deterministic' && r.execution === 'COMPLETED' && (typeof r.outcome !== 'string' || !OUTCOMES.includes(r.outcome))) out.push('a completed deterministic result needs outcome PASS, FAIL or UNKNOWN');
  if ((r.execution === 'ERROR' || r.kind === 'judgement') && 'outcome' in r) out.push('an ERROR execution or a judgement carries no outcome');
  if (r.kind === 'judgement' && r.execution === 'COMPLETED' && (typeof r.conclusion !== 'string' || r.conclusion === '')) out.push('a completed judgement needs a non-empty conclusion');
  const d = r.diagnostics;
  if (!Array.isArray(d) || d.some((x) => !x || typeof (x as Diagnostic).code !== 'string' || typeof (x as Diagnostic).message !== 'string')) out.push('diagnostics is required and must be a list of {code, message}');
  return out;
}

const HELP_WORDS = ['help', '--help', '-h'];

export function isHelpRequest(args: readonly string[]): boolean {
  return args.length > 0 && (HELP_WORDS.includes(args[0]) || args.includes('--help') || args.includes('-h'));
}

export type HelpSpec = { command: string; purpose: string; usage: string | string[]; examples?: string[]; selfCheck?: boolean };

// The self-check interface every capability may state in its own help (REQ16). SHARES owns this statement only: which
// capabilities implement `verify self`, and what "operational" means for each, belongs to the capability.
export function selfCheckHelp(): string {
  return [
    'Self-check (kaal-<x> verify self):',
    '  Invocation: kaal-<x> verify self - no argument, no input; it runs on the deployed capability alone and prints exactly',
    `  one ${SCHEMA} result. The Cases, Runner and Observer concepts are the kaal-tests contract; the capability decides what operational means.`,
    '  PASS     the capability established that it is operational',
    '  FAIL     the capability established that it is not operational, for example a bundled dependency it needs is established missing',
    '  UNKNOWN  the fact cannot be established; never PASS',
    '  ERROR    wrong use or a broken check, not a finding',
    '  Exit codes are the ones above. A capability that cannot start produces no result: use interpretRun to tell that from a reported FAIL.',
  ].join('\n') + '\n';
}

export function helpText(spec: HelpSpec): string {
  const usage = Array.isArray(spec.usage) ? spec.usage : [spec.usage];
  const lines = [
    `${spec.command} - ${spec.purpose}`,
    '',
    'Usage:',
    ...usage.map((u) => `  ${u}`),
    `  ${spec.command} help | --help | -h`,
    '',
    'Exit codes:',
    '  0  PASS (or a judgement that completed)',
    '  1  FAIL (a finding)',
    '  2  UNKNOWN',
    '  3  ERROR (an execution problem, not a finding)',
    '',
    `Result: one JSON line on stdout, schema ${SCHEMA}.`,
  ];
  if (spec.examples && spec.examples.length > 0) lines.push('', 'Examples:', ...spec.examples.map((e) => `  ${e}`));
  if (spec.selfCheck) lines.push('', ...selfCheckHelp().trimEnd().split('\n'));
  return lines.join('\n') + '\n';
}

export type Run = { invocation: 'REPORTED' | 'FAILED'; outcome: Outcome | 'COMPLETED' | 'ERROR'; problems: string[]; result?: Result };

// A run is a reported result only when its last output line is one conforming result and the exit code is the one that result
// requires. Anything else is a failed invocation, outcome ERROR: never FAIL and never PASS. Pure: no file, no process.
export function interpretRun(run: { exit: number | null; stdout: string; kind?: Kind }): Run {
  const failed = (...problems: string[]): Run => ({ invocation: 'FAILED', outcome: 'ERROR', problems });
  const lines = String(run.stdout ?? '').trim().split('\n').filter((l) => l.trim() !== '');
  if (lines.length === 0) return failed('the command printed no result');
  let value: unknown;
  try { value = JSON.parse(lines[lines.length - 1]); } catch { return failed('the last output line is not JSON'); }
  const problems = problemsOf(value);
  if (problems.length > 0) return failed(...problems);
  const result = value as Result;
  if (run.kind !== undefined && result.kind !== run.kind) return failed(`the result is a ${result.kind}, not a ${run.kind}`);
  const required = exitCodeOf(result);
  if (typeof run.exit !== 'number' || !Number.isInteger(run.exit) || run.exit < 0 || run.exit > 3) return failed(`the exit code ${String(run.exit)} is not one of 0 to 3`);
  if (run.exit !== required) return failed(`the exit code ${run.exit} differs from the ${required} that the result requires`);
  return { invocation: 'REPORTED', outcome: outcomeOfExit(run.exit, result.kind), problems: [], result };
}

export type RunRecord = { exit: number | null; stdout: string };
export type CommandRuns = { kind: Kind; help?: RunRecord; result?: RunRecord; misuse?: RunRecord };

const COMMAND_TOOL = 'kaal-shares verify command';
const isRunRecord = (v: unknown): v is RunRecord => {
  const r = v as Record<string, unknown> | null;
  return !!r && typeof r === 'object' && !Array.isArray(r) && (r.exit === null || typeof r.exit === 'number') && typeof r.stdout === 'string';
};

// The standard test of a command's contract (REQ20). It names no capability and starts no process: a consumer runs the target's
// help, one result-producing invocation and one wrong use, and hands the captured runs over. All three are required; a missing
// or unreadable run is UNKNOWN, never PASS. It reads no wording of any help text.
export function judgeCommand(input: unknown): Result {
  const i = input as Record<string, unknown> | null;
  if (!i || typeof i !== 'object' || Array.isArray(i) || (i.kind !== 'deterministic' && i.kind !== 'judgement')) {
    return createResult({ tool: COMMAND_TOOL, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message: 'expected { kind, help, result, misuse }, with kind deterministic or judgement' }] });
  }
  const kind = i.kind as Kind;
  const findings: Diagnostic[] = [];
  const missing: Diagnostic[] = [];
  const need = (name: 'help' | 'result' | 'misuse'): RunRecord | undefined => {
    const v = i[name];
    if (v === undefined) missing.push({ code: 'RUN_MISSING', message: `the ${name} run was not supplied, so it cannot be established` });
    else if (!isRunRecord(v)) missing.push({ code: 'RUN_UNREADABLE', message: `the ${name} run is not { exit, stdout }, so it cannot be established` });
    else return v;
    return undefined;
  };
  const help = need('help');
  if (help && (help.exit !== 0 || help.stdout.trim() === '')) findings.push({ code: 'HELP_NOT_CONFORMING', message: 'the help run must exit 0 and print something' });
  const result = need('result');
  if (result) {
    const r = interpretRun({ exit: result.exit, stdout: result.stdout, kind });
    if (r.invocation !== 'REPORTED') findings.push(...r.problems.map((message): Diagnostic => ({ code: 'RESULT_NOT_REPORTED', message })));
  }
  const misuse = need('misuse');
  if (misuse) {
    const r = interpretRun({ exit: misuse.exit, stdout: misuse.stdout });
    if (r.invocation !== 'REPORTED' || r.outcome !== 'ERROR' || misuse.exit !== 3) findings.push({ code: 'MISUSE_NOT_ERROR', message: 'a wrong use must be a reported ERROR with exit 3' });
  }
  const outcome = findings.length > 0 ? 'FAIL' : missing.length > 0 ? 'UNKNOWN' : 'PASS';
  return createResult({ tool: COMMAND_TOOL, kind: 'deterministic', execution: 'COMPLETED', outcome, diagnostics: [...findings, ...missing] });
}
