# PLAN - Prepare the PACKAGES supplier fixture from a clean checkout

## Why

TESTS B1 references PACKAGES T8 by GUID. On `main` at `6395743a`, invoking T8 from a clean checkout packages the supplier before its compiler has been installed. Pick then fails because the archive lacks TypeScript 5.9.3. On the same revision, both T8 checks pass after the locked dependency is installed.

## What

[G1](gaps/G1-missing-supplier-fixture-preparation.md) closes the fixture setup gap for [REQ7](../../11-requirements/req7.md). The supplier test harness prepares PACKAGES from its lockfile in an isolated source copy before packaging it. Keep T8's ID, GUID `6613a3c0-5e43-45cd-bcc3-b84180b6dac5` and existing assertions. The consumer fixture still supplies only the build declaration and source.

## Where

PACKAGES' source-side test fixture setup. PACKAGES owns its compiler and the setup used to exercise it. The later Case-standard alignment needs a Runner-owned preparation step and an Observer report keyed by the same Case GUIDs. Keep that migration separate from restoring B1.

## Test Case

With Node 24 and no PACKAGES `node_modules/`, invoke [T8](../../11-requirements/test-cases/T8-declared-typescript-build.test.mjs) directly. Both subtests must pass. Check that the checkout stays clean, the resulting archive installs offline, the target requires no compiler installation, and the negative build and compiler checks still pass.
