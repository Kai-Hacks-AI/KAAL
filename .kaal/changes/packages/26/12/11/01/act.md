# ACT - Confirm compares a descriptive publisher declaration by correspondence (CHG30)

This retrospective covers the PLAN [#4701](https://github.com/Kai-Hacks-AI/KAAL/pull/4701) with amendments [#4757](https://github.com/Kai-Hacks-AI/KAAL/pull/4757) (the mechanism), [#4764](https://github.com/Kai-Hacks-AI/KAAL/pull/4764) (the verifier comes from the caller), [#4798](https://github.com/Kai-Hacks-AI/KAAL/pull/4798) (a rejecting verifier is FAIL) and [#4821](https://github.com/Kai-Hacks-AI/KAAL/pull/4821) (authentic bound provenance is mandatory), and the DO [#4819](https://github.com/Kai-Hacks-AI/KAAL/pull/4819), on the collector `kaal/engineering/kaal-packages-chg30`.

## Liked

The need was narrow and stayed narrow. Confirm now compares each part of a descriptive `trustedPublisher` declaration with what is observed, lists every part with its declared value, observed value and verdict in `detail.publisher`, and never reports an unobservable part as agreement. The provider is established from the observations and only then compared with the declaration. Authenticity is established by a verifier the caller passes in, so HOSTS keeps no runtime dependency and PACKAGES knows no Sigstore. The review cycle made the rule stricter at each step, and each step was a narrow amendment before the code moved.

## Learned

- Read the dependency's own semantics before writing the PLAN's Case. HOSTS reports a rejected attestation as FAIL and an unavailable verification as UNKNOWN; the PLAN had both as UNKNOWN until the DO met the real function (#4798).
- A rule with a convenient exemption is a hole. The first correspondence asked for provenance only when the declaration named a repository, a workflow or a provider; a declaration of identifiers only, or an empty one, passed without it. The CPO finding on the DO closed that (#4821), and the regression Case now crosses every declaration shape with every evidence shape.
- A version string names the bytes. HOSTS `observeProvenance` was on main but HOSTS still declared rc.1, so bundling it would have been two artifacts under one name. The DO waited for HOSTS to declare rc.2 and bundled that, pinned by digest, content commit `2176ac7`.
- A Case that makes a registry, an install and a pack for each assertion is slow. Sharing one set-up per test brought the new Cases from several minutes to about 75 seconds.

## Lacked

- Live authenticity. The Cases use a stand-in verifier, which establishes the decision logic and not that an attestation is genuine. A real PASS needs Engineering to compose a trusted verifier as an explicit, versioned dependency (BLK2), and then a real run against a published version.
- A source for the declared commit: HOSTS does not report it today, so a declared commit stays UNKNOWN.
- A command-line way to supply a verifier. A function cannot be passed on a command line and no option was invented, so only the library entry can reach PASS.

## Longed For

The first real Confirm that reaches PASS, with Engineering's verifier, on a release that was staged and approved. The rest of step 6 and the move of PACKAGES onto HOSTS (step 7).

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs staging or publication, WIRE, credential configuration, permission or ruleset change was done or authorized.
