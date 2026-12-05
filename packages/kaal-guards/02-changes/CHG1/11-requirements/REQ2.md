---
id: REQ2
guid: 50a5b436-219f-4d81-8a61-219ebe339a91
---

`protect` prints one result of the SHARES contract as the last line of stdout and exits with the exit code the SHARES library gives for it. GUARDS defines no vocabulary, exit code, mapping or result shape of its own; it calls the SHARES library and restates nothing. GUARDS' own report (subject, declared subjects, safeguards, skipped folders) travels in the opaque `detail`. Each safeguard's exit code and output are captured unchanged; JSON output, such as a CONTROLS result, is carried as found inside `detail` and never read.

Each safeguard declares its `kind` explicitly, as the SHARES contract defines kinds; GUARDS knows no functional capability and infers nothing from a command. A declaration without a valid kind is invalid, so its subject is UNKNOWN in the contract's sense. A safeguard's exit code is interpreted only by the SHARES library, given the declared kind, and the safeguard's status is the word it returns. A completed judgement is never an evidence outcome: it keeps the contract's judgement word, its conclusion stays in its own output and it contributes no evidence outcome. A subject with no deterministic safeguard has no evidence outcome from GUARDS, so the result is UNKNOWN with a diagnostic. The aggregate over mixed safeguards is REQ8. If GUARDS itself cannot execute, the result says so in the contract's terms. There is no verdict field.

**Verified by:** safeguards that end in each outcome the SHARES library maps, a completed and a non-completing judgement, one printing JSON, and a declaration without a kind: the last stdout line is a SHARES result, safeguard output is unchanged in `detail`, every status and exit code is the one the SHARES library returns, a completed judgement is never an evidence outcome, and a subject with only judgements is UNKNOWN.
