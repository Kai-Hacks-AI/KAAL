// The command contract belongs to SHARES. A Case that needs a status asks the SHARES library for it and never restates it.
// Without the library the observation is UNKNOWN (the Case is skipped), never GREEN.
export async function exitOf(outcome) {
  try {
    const shares = await import('@kaihacksai/kaal-shares');
    return shares.exitCodeOf(shares.createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: outcome === 'ERROR' ? 'ERROR' : 'COMPLETED', outcome }));
  } catch {
    return undefined;
  }
}

// A consumer keeps its own report in the `detail` of the SHARES result envelope on stdout.
export function resultOf(run) {
  return JSON.parse(run.stdout);
}
export function reportOf(run) {
  return resultOf(run).detail?.report ?? '';
}
