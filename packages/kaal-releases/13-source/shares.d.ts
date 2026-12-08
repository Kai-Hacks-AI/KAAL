// SHARES ships no declarations yet; this declares the part of the contract used here. Remove once SHARES carries its own types.
declare module '@kaihacksai/kaal-shares' {
  export function createResult(input: { tool: string; kind: 'deterministic' | 'judgement'; execution: 'COMPLETED' | 'ERROR'; outcome?: string; diagnostics?: { code: string; message: string }[]; detail?: unknown }): unknown;
  export function exitCodeOf(result: unknown): number;
  export function serialize(result: unknown): string;
  export function isHelpRequest(args: readonly string[]): boolean;
  export function helpText(spec: { command: string; purpose: string; usage: string; examples?: string[] }): string;
}
