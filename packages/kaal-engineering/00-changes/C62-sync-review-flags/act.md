# C62 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C62 in the collector. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

Release's question became a small, checked shape: six rows at the three places a SYNC runs, CTL8 `advisory` (today's dry run) and CTL7 `on`. The CTL7 value was checked against the controls library, not assumed: `on` runs the control in its declared detective mode and never blocks, while `advisory` or `off` would stamp it ADVISORY and weaken it.

## Learned

A first design that moved the reviewer into a new record was dropped by Kai in one sentence: he handles the author-is-owner case with two accounts, so CODEOWNERS stays the only source. I had asked for a value I could not read (Actions variables are refused through the proxy) and routed it through three parties before the owner decided it was not needed. Ask whether a thing is needed before asking where it lives.

## Lacked

The workflow and the entry still read the repository variables; the rows are declarations until Release adapts `sync-act.yml` and `cli.mjs` (B7). The reviewer fallback in `review Sync` is still to be removed, fail-closed when no independent reviewer, by Release.

## Longed For

Release's adaptation so the flags are read, then the Owner's own approve-on go, then the variables deleted by hand when asked.

## Closed

G152, the sync switches outside the flag file, is closed by T1924 (GREEN): `release/CTL8` `KAAL_SYNC_APPROVE` is `advisory` and `release/CTL7` `KAAL_SYNC_VERIFY` is `on` at Collecting, Hotfixing and Wiring. No reviewer record exists. The engineering lane is 799 pass, 0 fail. No workflow, variable, ruleset, WIRE or approve-on change.

## Sentence

Ask Whether It Is Needed Before Asking Where It Lives.
