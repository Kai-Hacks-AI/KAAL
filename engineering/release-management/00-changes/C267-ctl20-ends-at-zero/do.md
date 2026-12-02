# release/C267 DO (narrowed by amendment 2)

- Removed `04-controls/CTL20-gate-verify-triggers/baseline.json`; `history.jsonl` untouched (sha-256 `6bb0e9d876f6b29bbe84db77134d61a6b06048eea2220424f50dcd6c5f98ef75`, six lines, last `from 1 to 0`), checked byte for byte by T1925.
- `CTL20.md`: `strategy`, `baseline-source`, `owner` and `exit` removed (its prose is a carried draft judged by T1129 and stays as it is).
- T1925 renamed `.red.mjs` to `.test.mjs` (green): the retirement meets `judgeRetirement`, history byte for byte and by hash, and its four refusals.
- Cases changed, as named by amendments 1 and 2: T1410, T1418, T1422; T1522 and T1523 no longer loop over CTL20 (a comment names this Change).
- Not here any more (amendment 2): `verify-triggers.mjs`, T1926, T1421 and T1430. Those are release/C268's, on main (#3640); this tree is judged with main's judge, which accepts a head with no baseline when the accepted baseline is empty.
- `A67-delivery-locations/delivery-locations.json` unchanged on purpose.
