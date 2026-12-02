# C297 do

Red to green: T2118 to T2122 (F274) were RED on the collector tip (the template had no `scriptsLayout`, `scripts/lib/scripts-layout.mjs` was absent); they are GREEN with the rule in `references/package-layout.json` and the pure `judgeScriptsLayout` in `skills/kaal-engineering/scripts/lib/scripts-layout.mjs`. The amended T1177 and T1227 (N19, N20) stay GREEN: `scripts/` holds `check-layout.mjs` and `lib/`, and `lib/` holds no shebang file.

Changed: the template gains `scriptsLayout` on `13-source`; `package-layout.md` gains one sentence (executables in `scripts/`, libraries in `scripts/lib/`, the shebang is a convention, shims keep their path until callers migrate); `scripts-layout.mjs` added as a library, so Engineering follows its own rule; T2118 to T2122 renamed from `.red.mjs` to `.test.mjs`.

Not changed: no package moved, no ratchet or baseline adopted, no control over the real packages, no workflow, WIRE or ruleset. Moving `judgeLayout` and `judgeWorkspace` out of `check-layout.mjs` into `scripts/lib/` is a separate later Change. Each capability owner resolves its own non-compliance under a Controls ratchet in its own later Change.
