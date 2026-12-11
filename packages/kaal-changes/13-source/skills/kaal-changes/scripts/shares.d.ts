// The bundled SHARES ships its library as JavaScript without type declarations, so CHANGES declares only the calls it uses.
// The contract itself (statuses, exit codes, envelope, help text) stays in SHARES and is not restated here.
declare module '@kaihacksai/kaal-shares' {
  type Result = { schema: string; tool: string; kind: string; execution: string; outcome?: string; diagnostics: { code: string; message: string }[]; detail?: unknown };
  export function createResult(input: { tool: string; kind: 'deterministic' | 'judgement'; execution: 'COMPLETED' | 'ERROR'; outcome?: string; conclusion?: string; evidence?: { valid?: boolean; complete?: boolean }; diagnostics?: { code: string; message: string }[]; detail?: unknown }): Result;
  export function exitCodeOf(result: unknown): number;
  export function helpText(spec: { command: string; purpose: string; usage: string; examples?: string[] }): string;
  export function isHelpRequest(args: readonly string[]): boolean;
  export function serialize(result: Result): string;
}
