// The upstream validator (`agentskills`, skills-ref) is an external prerequisite; its version is pinned where Engineering pins tools, not here.
// A Case that needs it asks needValidator. Without the validator the Case is UNKNOWN (todo), unless KAAL_REQUIRE_VALIDATOR=1, when a missing validator is a failure,
// so a green run cannot hide that essential Cases did not run.
import { spawnSync } from 'node:child_process';

export function validatorAvailable(): boolean {
  return spawnSync('agentskills', ['--help'], { stdio: 'ignore' }).error === undefined;
}

export interface Context { todo(message?: string): void }

export function needValidator(
  context: Context,
  state: { available: boolean; required: boolean } = { available: validatorAvailable(), required: process.env.KAAL_REQUIRE_VALIDATOR === '1' },
): boolean {
  if (state.available) return true;
  if (state.required) throw new Error('the upstream agentskills validator is not installed and KAAL_REQUIRE_VALIDATOR=1 requires it');
  context.todo('UNKNOWN: the upstream agentskills validator is not installed');
  return false;
}
