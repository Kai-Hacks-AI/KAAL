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

export function helpText(spec: { command: string; purpose: string; usage: string; examples?: string[] }): string {
  const lines = [
    `${spec.command} - ${spec.purpose}`,
    '',
    'Usage:',
    `  ${spec.usage}`,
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
  return lines.join('\n') + '\n';
}
