# DO CHG1 - kaal-releases composition

Delivered as planned: `13-source/kaal-releases.ts` (the `composition` command and help, on the SHARES result, exit codes and help), `package.json` with the declared TypeScript build, `tsconfig.json`, SHARES bundled from `vendor/` as in kaal-tests and kaal-packages, `AGENTS.md`.

The Case is the evidence: TC1 (REQ1) runs the built command; TC2 reads the Observer's report for TC1. Not here: scope negotiation, Skill, publication.

Finding: SHARES ships no type declarations, so `13-source/shares.d.ts` declares the part used; it goes when SHARES carries its own types (for SHARES to resolve).
