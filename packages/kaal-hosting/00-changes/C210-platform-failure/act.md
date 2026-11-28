# C210 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- The one function (`classifyPlatformFailure`) is the only place that decides a kind and the only place that cleans text, so no adapter has a rule of its own. Controls and Release adopt it by import and carry no copy.
- The CPO's three holds each made the contract tighter, not looser: a text claim of a setting or a missing object is believed only with an independent check (`corroborated`), scope that the PLAN named is delivered whatever the Cases cover, and no-credentials holds for every emitted text.
- A failure has one place to say it is unsure (`ambiguous` with `other`), so a consumer never has to guess a cause that GitHub did not state.

## Learned

- A Case belongs to the PLAN. When a hold asked for a new Case, the DO could not carry it: the DO was closed, a PLAN amendment merged, and the DO was raised again on the new collector tip. Two rounds of this cost about an hour each; Cases for every emitted field and every call named in the PLAN would have saved them.
- A credential shape alone cannot prove a known secret is removed: a JWT shape swallows the letters after it, so the output looked clean either way. A Case that follows the secret with letters tells the two apart (`Bad credentials [removed]TAIL`).
- CodeQL flags `includes("api.github.com")` in a Case as a URL substring check. Test that an address is gone with a pattern for what must not remain, not with a host.
- A bucket name that fits a plain-word pattern can still be a token (`ghs_...` fits). A value is a plain name only if cleaning leaves it unchanged.
- The dedicated branch is gone after each merge, so a PLAN amendment and its DO cannot share a branch; push the amendment alone, close the DO, and re-raise it.

## Lacked

- Evidence against GitHub itself: the Cases run against the stand-in, and what GitHub answers to a refused token request (its status, headers and message) is read from its documentation, not observed.
- The actual rate-limit boundaries per bucket. The failure carries a bucket name only when GitHub names one, otherwise `unknown`.

## Longed For

- A real refused call under the Apps' installations, recorded once, so the stand-in's answers can be checked against GitHub.
- Consumers that adopt the function: Controls C179 (cause in the verdict) and Release C200 (raw diagnostics superseded).

## Follow-ups

- Controls C179 adopts the failure in its verdict; Release C200 is superseded for the cause. Each is its own Change.
- Hosting next: the API budget mechanism and call counter (the real rate-limit boundaries first), then the App authority standard including the Dispatcher's enqueue ability (a probe decides whether contents write is needed; widening is the Owner's decision), then the Windows "host not empty" race.
- No WIRE, key, installation, workflow activation, ruleset or publication is authorized by this Change.
