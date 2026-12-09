# DO - GUIDES adopts SHARES `verify result`

The DO is on the CHG6 PLAN [#4500](https://github.com/Kai-Hacks-AI/KAAL/pull/4500) and its amendment [#4509](https://github.com/Kai-Hacks-AI/KAAL/pull/4509) (GAP2, TC44), on the collector cut from main after SHARES CHG4 (#4495) and GUIDES CHG10 (#4484). Behaviour of `verify skill` does not change.

## What changed

- **Vendored SHARES.** `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz` is replaced by the artifact Picked and Packed by PACKAGES from `packages/kaal-shares` on main (unchanged since the CHG4 promotion `35f4e987`, checked at `804be5f1`). sha256 `6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501`, integrity `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==`. The version stays `0.0.1-rc.0`; the lock follows (integrity and the `bin` path `skills/kaal-shares/scripts/cli.js`).
- **Helper.** `conformance()` asks `verify result --exit <code>` with the last stdout line on standard input and nothing else; the `check` fallback and its file handling (CHG10) are deleted.
- **TC42.** Its one test that asserted the fallback is retired, as the amendment says; its other tests stay GREEN.
- **Pointers.** Case comments and messages that named `kaal-shares check` name `verify result`.

## Verified

TC24 (GAP1) RED before, GREEN with the new tarball. TC44 (GAP2) RED before (1 pass, 1 fail), GREEN after. All Cases at this head: 25 tests, 23 pass, 0 fail, 2 todo (the CHG3 and CHG4 block Cases, UNKNOWN by design without a bound Observer report). No new command, no new dependency, no wiring.
