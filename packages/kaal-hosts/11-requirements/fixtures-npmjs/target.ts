// What an npmjs Case uses to get its registry from the run. The Case names no fake and no endpoint: the run chose the target (HOSTS_TARGET_NPMJS), and this is the run's side of it.
// With no target chosen, or one the Case does not support, the Case is UNKNOWN. Nothing here falls back to a fake, and nothing turns a missing target into GREEN.
export function unknownBecause(supports: readonly string[], target: string | undefined): string | undefined {
  if (target === undefined) return 'UNKNOWN: the run chose no npmjs target (HOSTS_TARGET_NPMJS)';
  if (!supports.includes(target)) return `UNKNOWN: this Case supports ${supports.join(', ')}, the run chose ${target}`;
  return undefined;
}

export async function registry(target: string | undefined, options: import('./fake-registry.ts').Options) {
  if (target !== 'fake') throw new Error(`no registry can be made against the target ${String(target)}`);
  const { fakeRegistry } = await import('./fake-registry.ts');
  return fakeRegistry(options);
}
