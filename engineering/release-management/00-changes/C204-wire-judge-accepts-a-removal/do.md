# release/C204 DO

The `remove` kind in `05-src/wiring/wire-judge.mjs`: a removal is right when the target is under a wirable location, is absent after the change (`removed: true`, no text), has a preimage on main whose hash equals the declared `sha256`, and has no source on main. A copy and a move are judged as before. T1806 is renamed from `T1806.red.mjs` to `T1806.test.mjs`, unchanged.

The PLAN named the callers to be found. There is none in the repository: the judge is a pure function, and nothing here builds `pairs` or `changed` from a pull request, so no caller changes.
