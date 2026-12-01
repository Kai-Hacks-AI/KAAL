# release/C267 DO

- Removed `04-controls/CTL20-gate-verify-triggers/baseline.json`; `history.jsonl` untouched (sha-256 `6bb0e9d876f6b29bbe84db77134d61a6b06048eea2220424f50dcd6c5f98ef75`, six lines, last `from 1 to 0`), checked byte for byte by T1925.
- `CTL20.md`: `strategy`, `baseline-source`, `owner` and `exit` removed (its prose is a carried draft judged by T1129 and stays as it is).
- `05-src/triggers/verify-triggers.mjs`: plain mode when neither the base nor the default branch holds a baseline file (any use FAILs, none PASSes, no history read); absent is told from unreadable (a present but unreadable file is `null` and stays UNKNOWN).
- T1925 and T1926 renamed `.red.mjs` to `.test.mjs` (green); T1925 compares the raw history byte for byte and by hash, and runs `judgeRetirement` including its four refusals.
- Cases changed, as named by amendment 1: T1410, T1418, T1421, T1422, T1430. T1522 and T1523 no longer loop over CTL20 (a comment names this Change).
- `A67-delivery-locations/delivery-locations.json` unchanged on purpose.
