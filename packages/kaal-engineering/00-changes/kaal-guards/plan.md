# PLAN - KAAL GUARDS bootstrap

## Why

Prove that a consumer can enforce one rule at one boundary. Use the existing Guard distinction between a check's verdict and the action the boundary permits.

## What

Start with one local pre-push hook in an Engineering fixture. The hook invokes one installed command, `kaal-guards run pre-push`, and returns its exit status. GUARDS allows the push on `PASS` and blocks it on `FAIL` or `UNKNOWN`, with the reason visible to the user. Confirm the outcome contract against the first CONTROLS implementation.

## Where

Follow the emerging KAAL package standard and minimum BASS, with no dependencies on other KAAL packages. Engineering owns `.kaal/config/guard.json` and uses it to assign one control command to the named `pre-push` guard. GUARDS reads that configuration, runs the control and applies its outcome. The existing Guard stays in service.

## Test Case

Push to a disposable local remote using the same hook and control. Verify that a pass updates the remote and that a failure or unavailable verdict leaves the remote unchanged. Start with one consumer test observation per judgment.
