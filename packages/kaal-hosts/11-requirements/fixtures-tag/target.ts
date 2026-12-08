// What a GitHub Case uses to get its GitHub from the run. The Case names no fake and no endpoint: the run chose the target (HOSTS_TARGET_GITHUB), and this is the run's side of it.
// With no target chosen, or one the Case does not support, the Case is UNKNOWN. Nothing here falls back to a fake, and nothing turns a missing target into GREEN.
export type Seen = { method: string; path: string; auth: string | undefined; body: any };
export type Scenario = { origin: string; seen: Seen[]; close: () => Promise<void> };
export type Options = { appId: number; reportedAppId?: number; existingTags?: string[]; installationPermissions?: Record<string, string>; redirectTo?: string; respond?: Record<string, { status: number; json?: unknown }> };

export function unknownBecause(supports: readonly string[], target: string | undefined): string | undefined {
  if (target === undefined) return 'UNKNOWN: the run chose no GitHub target (HOSTS_TARGET_GITHUB)';
  if (!supports.includes(target)) return `UNKNOWN: this Case supports ${supports.join(', ')}, the run chose ${target}`;
  return undefined;
}

// A scenario of the chosen target. The fake target is started here, by the run's side; a real target has no scenario to make, so a Case that needs one supports only the fake.
export async function scenario(target: string | undefined, options: Options): Promise<Scenario> {
  if (target !== 'fake') throw new Error(`no scenario can be made against the target ${String(target)}`);
  const { fakeGitHub } = await import('./fake-github.ts');
  return fakeGitHub(options);
}
