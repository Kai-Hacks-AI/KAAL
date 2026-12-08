---
id: REQ14
guid: 98dd2493-e322-4c48-a983-c508a38a365a
---

SHARES does no file handling and no other OS handling; that belongs to HOSTS alone, and SHARES has no runtime dependency on HOSTS. `kaal-shares check [--exit <code>]` reads exactly one result from standard input and nothing else: it takes no file argument, so a positional argument is wrong usage and is `ERROR` (3). Empty or unreadable standard input is `UNKNOWN` (2), not a crash and not `PASS`. Everything else REQ4 states about the checked result (`PASS` when conforming, `FAIL` when readable but not conforming or the exit code differs, unknown extra fields ignored, itself a SHARES result) is unchanged. The built library and command import no file-system, path, OS or process-spawning module of Node (`node:fs`, `node:path`, `node:os`, `node:child_process` and their unprefixed names); anything OS-related a consumer needs is passed in by the consumer. The input form of REQ4 (`<result.json>`), the help text, the Skill and its evals follow in the DO.

**Verified by:** the built command only (`test-cases/REQ14-no_file_handling.test.ts`).
