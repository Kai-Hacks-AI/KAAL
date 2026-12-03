# PLAN - KAAL GUARDS bootstrap

## Why

Prove that a consumer can enforce one rule at one boundary. Use the existing Guard distinction between a check's verdict and the action the boundary permits.

## What

Start with one local pre-push hook in an Engineering fixture. Engineering supplies one control command. The hook allows the push on `PASS` and blocks it on `FAIL` or `UNKNOWN`, with the reason visible to the user. Confirm the outcome contract against the first CONTROLS implementation.

## Where

Follow the emerging KAAL package standard and minimum BASS, with no dependencies on other KAAL packages. Engineering owns the hook configuration and selects the control. GUARDS owns how the outcome is applied at this boundary. The existing Guard stays in service.

## Test Case

Push to a disposable local remote using the same hook and control. Verify that a pass updates the remote and that a failure or unavailable verdict leaves the remote unchanged. Start with one consumer test observation per judgment.
