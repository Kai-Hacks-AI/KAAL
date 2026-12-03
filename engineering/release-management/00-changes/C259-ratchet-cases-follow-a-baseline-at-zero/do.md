# DO release/C259

Done as the PLAN says, and nothing else: release/T1523 (C134) skips a ratchet whose baseline is empty (`if (baseline.length === 0) continue;`, with a comment naming it spent and pointing at release/C230); a ratchet with entries is judged exactly as before. No new Case, no source, baseline, history, WIRE or ruleset change.

Shown: on a scratch tree holding the check 2 WIRE (the legacy workflow removed, CTL20 1 to 0, CTL36 3 to 2, one history line each) every Case file of release-management, change-isolation and github passes (499), where T1523 was red before (`CTL20-gate-verify-triggers: history-without-change`), and the real install judge (`wire-judge.mjs`) accepts the five paths.
