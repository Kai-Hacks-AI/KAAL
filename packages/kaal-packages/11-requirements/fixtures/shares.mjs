// The command contract belongs to SHARES. A Case that needs a status asks the SHARES library for it and never restates it.
// Without the library the observation is UNKNOWN (the Case is skipped), never GREEN.
export async function exitOf(outcome) {
  try {
    const shares = await import('@kaihacksai/kaal-shares');
    return shares.exitCodeOf(shares.createResult({ tool: 'kaal-packages', kind: 'deterministic', execution: 'completed', outcome }));
  } catch {
    return undefined;
  }
}
