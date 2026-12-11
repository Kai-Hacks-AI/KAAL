---
id: RV1
guid: c05b5e73-23a3-45db-b680-67d8bcc24633
status: observed
---

# RV1 - BLK1 (the published SHARES artifact) validated by an agent

**What happened:** BLK1 of CHG1 needs `@kaihacksai/kaal-shares` to be available on npmjs at rc.0 (dist-tag `next`), shown by publication evidence and not by presence on main. SHARES CHG10 put the PACKAGES Confirm record on main (`packages/kaal-shares/02-releases/0/0/1/rc.0/confirm.json`, main `716592b9`, 11 Dec). The block Test Case (TC9) could not read it as written, so by the Owner's direction (HAPTIC: where the program cannot verify, an agent validates; with no script, Skill or AGENTS.md guidance for it, a bare agent) a bare agent read the file and judged the block. TC9 stays UNKNOWN; this record is not a waiver.

**Judgement: the need of BLK1 is met.** Reasoning:
- `confirm.json` holds `next` and `latest`, each `kaal-shares/result@1`, `tool` `kaal-packages`, `execution` COMPLETED, `outcome` PASS, no diagnostics.
- Both name `@kaihacksai/kaal-shares@0.0.1-rc.0` with integrity `sha512-9hJ9RpwX...B/E7fxQ==` on `https://registry.npmjs.org`, at `next` and at `latest`.
- A read-only observation of the registry on 11 Dec agrees: dist-tags `next` and `latest` both `0.0.1-rc.0`, `dist.integrity` equal to the recorded value.
- BLK1 asks for availability of a declared dependency, not for the provenance of the publication.

**Caveats, not hidden:** the publication was manual (`manualPublication: true`; PACKAGES' own words: no Ship evidence, `firstPublication` is the Owner's declaration, no staging claimed), the authorization-after-publication defect and the `0.0.0-stage` explanation stay as SHARES recorded them, and `latest` pointing at rc.0 is the Owner-accepted explanation. None of these changes availability.

**Learning:** a block Test Case should read the form of evidence the supplier actually delivers. TC9 now validates the supplied Confirm result (`KAAL_CONFIRM_RECORD`) and verifies on its own next time.

**Not decided here:** whether this validation lifts the block for the DO. That is the Owner's explicit go.

An observed learning, not a standard.
