# PLAN - PACKAGES requirement Cases use only the public interface

## Intent

Owner ruling of 2026-12-04: a requirement Case tests the What only through the package's public interface and never through internals, so it stays stable when the architecture changes. The C4 DO ([#3881](https://github.com/Kai-Hacks-AI/KAAL/pull/3881)) checked the PACKAGES Cases against it and reported two findings. This PLAN proposes their fixes. The public interface of PACKAGES is the installed `kaal-packages` command, its documented outputs (the Pick receipt, the Pack report) and what an installation of the package tarball leaves for a consumer.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-installed-compiler-read.md) | The standalone-installation Case (NFR1) reads the installed package's `node_modules/typescript` to see which compiler version came with it. | It reads the compiler identity PACKAGES records in a Pick receipt, which REQ7 already requires, and it lists only what an installation leaves for the consumer. |
| [G2](gaps/G2-installed-tool-edited.md) | The declared-build Case (REQ7) edits `node_modules/typescript` inside the installed package to simulate a missing or mismatched compiler. | It installs a variant of the PACKAGES tarball whose bundled compiler is missing or another version, as a consumer would install any tarball, and runs the same command. |

## Block and verification

[B1](blocks/B1-tests-reports-internal-reach.md) is the supplier need: TESTS reports Cases that reach into the internals of an installed package. Until TESTS supplies it, the conformance of these Cases is observed UNKNOWN. The existing behavior Cases stay GREEN. A change Case sits beside each gap and the block. Each reads only the TESTS report, and no file stores a status.

## Scope

PLAN only. The behavior under test is unchanged: Pick and Pack, the Skill and the receipt format are untouched. This PLAN does not add the `@types/node` need of the CHANGES build ([#3883](https://github.com/Kai-Hacks-AI/KAAL/pull/3883)); that is a separate PACKAGES backlog item.
