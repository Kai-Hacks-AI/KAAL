# engineering/D5: the placement lane reads a planned-red skip as UNKNOWN and fails

Owner: the engineering capability (the placement lane, `engineering/placement/lane/`). Raised by Engineering on 30 November 2026 from the controls PLANs #3496 and #3497, which the lane blocks. This record changes no source, test, script or package.

## Record

```json
{
  "id": "engineering/D5",
  "context": "engineering (the placement lane over a package, engineering/placement/lane; Change contract change/C272 planned-red)",
  "expected": "A Case that a Change lists in its `planned-red.json` and that the package runner skips as held elsewhere is judged by the lane as held, not as an error: the lane passes while the Change is open and the Case is the one it planned (engineering/F231 to F233).",
  "observed": "Over packages/kaal-controls the runner (test/cases.test.mjs) skips the Cases listed in a Change's planned-red.json and names them held elsewhere. Testing's runner reads a skip as UNKNOWN, so the lane reports error:<Case> and exits with findings, and the PLANs #3496 and #3497 fail on it. The Case T1735 inlines the Case in its own fixture, so the path through the real package runner is never exercised.",
  "where": "engineering/placement/lane/judge-lane.mjs and the skip the package runner makes of a listed Case; the Cases of F232 (T1735) do not cover the real-package path",
  "status": "confirmed"
}
```

## Notes

- The record is Engineering's, as given by Engineering; this thread did not reproduce the lane run. The Case that proves it, and the correction (an engineering/C57 amendment and a Controls amendment), are Engineering's. The Case points at this Defect with its first line, so the state is derived from it.
- A Defect is observed. This record names no Intent or Requirement, and carries no list of Test Cases.
