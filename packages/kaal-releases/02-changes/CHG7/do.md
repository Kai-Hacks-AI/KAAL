# DO CHG7 - kaal-releases is ready to pack

Delivered as planned: a short `README.md` (what it is, how to run it, the contract belongs to SHARES) and `skills/` in `files`, with REQ7 and its permanent Case TC14. No command behaviour changed.

Evidence: the change Case TC13 (GAP1) is GREEN. Locally, `bash engineering/.kaal/wiring/workflows/packages-tool.sh pick packages/kaal-releases` answers `ready-to-pack` with no findings (it was `needs-fix` with the two findings Engineering reported). The Case reads only this package; that Pick is ready is PACKAGES' check, witnessed by Engineering's `prepare releases` row. The INTERIM debt marker in the approved `plan.md` still names TC13 and dies with the Change at its ACT.

Not done, as planned: Pick still reports `dist/kaal-releases.js` as outside the Skill; relocating the command into the Skill is a separate Change. No WIRE, ruleset or publication.
