# PLAN - KAAL CONTROLS bootstrap

## Why

Give a consumer one small way to judge whether a rule was met using a test observation. Reuse the existing Controls distinction between a detective verdict and enforcement.

## What

Start with one consumer-owned detective control and one test observation per judgment. Report `PASS` when the observation satisfies the rule, `FAIL` when it shows a violation, and `UNKNOWN` when the evidence cannot support a verdict. The verdict is evidence for the consumer to use.

## Where

Put the bootstrap interface in `kaal-controls`, following the emerging KAAL package standard and minimum BASS. The consumer supplies the rule and observation. The skill guides the judgment through one command with no dependencies on other KAAL packages. Existing Controls continue to operate while the separate transition is planned.

## Test Case

In a clean Engineering fixture, use one consumer-owned rule and a KAAL TESTS result. Exercise the same control with a passing result, a failing result and missing evidence. Check for `PASS`, `FAIL` and `UNKNOWN` respectively.
