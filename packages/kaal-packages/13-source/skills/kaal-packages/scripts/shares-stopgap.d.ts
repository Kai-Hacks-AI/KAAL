// STOPGAP (CHG25 BLK1): the SHARES rc.0 tarball PACKAGES bundles ships no declarations. This declares only what PACKAGES imports.
// Delete it when SHARES delivers its declarations, and compile against those instead.
declare module '@kaihacksai/kaal-shares' {
  export function createResult(input: Record<string, unknown>): Record<string, unknown>;
  export function exitCodeOf(result: Record<string, unknown>): number;
  export function serialize(result: Record<string, unknown>): string;
}
