# release/C224 DO

Done as the PLAN says, and nothing else:
- The source `05-src/wiring/workflows/change-isolation.yml` is removed. The plain source `change-isolation-plain.yml` is untouched.
- release/T1641, T1644 (C168) and T1866 (C216) lose the one element `change-isolation.yml`; their expectations for `lineage-synchronization.yml` stay.
- release/T1571 (C153) no longer reads the installed legacy workflow. The three comparisons with it became assertions against the literals the legacy workflow gave (HEAD and BASE of the world, BASE_REF `main`, KAAL_DEFAULT `main`, KAAL_ATTESTATION `deferred`, the command tail `"$HEAD" --base "$BASE" --base-ref "$BASE_REF"`, and the verdicts each world already asserted). Every assertion on the plain source stays.
- `evidence/check-1.md` of release/C153 gains "Soak after the swap" (12 successful preventive runs on 12 distinct revisions, read from the API, each with CTL42 verdict PASS, mode preventive, applied true; no failures), "Failures of the soak, reported apart" and "Coverage of the replaced check". Evidence only; it authorizes nothing.
- T1903, T1904 and T1905 are renamed from `.red.mjs` to `.test.mjs`, unchanged. All three were red before and are green.

Run after the DO: every Case file of release-management, change-isolation and github: 492 pass, 0 fail.

Not done, as the PLAN says: no WIRE and the installed `.github/workflows/change-isolation.yml` is untouched; no baseline, ruleset, flag or credential change; check 2 stays held.
