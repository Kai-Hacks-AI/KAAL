---
id: RT4
guid: 1c8e5f27-93a4-4d60-b7e2-5a0f9d3c81b6
---

# RT4 - The legacy Git hooks went to zero before the new ones exist (12-08)

**What it was.** One `pre-push` dispatcher in `.githooks/`, enabled only where someone ran `git config core.hooksPath .githooks`, so it ran in no clone by default. It ran two hooks. The old one (`.githooks/old/pre-push`) judged KAAL's branching and Change Isolation through the legacy `kaal-guard` and the old lineage rules; "CI stays the authority", it was early local feedback. The new one (`new/pre-push.d/verify-stages-developing`, from release-management C26) ran a release-management judge on the declared `.githooks` tree. Hook sources and a Guard template for external repositories fed it.

**Why it went.** Both belong to the legacy lane that was shut down (Kai, 12-05 and 12-08). The old hook still depends on the legacy `kaal-guard`, which the root `package.json` links from `legacy/packages/kaal-guard` as a devDependency, so it probably still runs after `npm ci`; it judges rules that belong to the retired lane (read from the files; not confirmed by a run). The checks it fed were retired from CI. The second hook judged only its own tree. Nothing installed hooks automatically, so a clone either had a broken hook or none.

**What to keep.** A hook is local and optional by nature, so CI and the rulesets stay the authority; a hook is feedback and a way to refuse early, never the gate. A hook that depends on an installed package fails closed for everyone who has not installed it, and keeps a legacy package alive only for the hook: a hook set must carry its own dependency or install it, and its dependency must be one of the new packages. Hooks are set per clone, so installing them is a deliberate step, not something a file in the repository can assume.

**What next (Owner, 12-08).** Start from zero and use every Git hook type that helps, built fresh by GUARDS and wired by Engineering, one command. This note adds no hook and no rule.

**Where it is caught.** Station developing (githooks), family KAAL guards, when it exists. Until then nothing runs there.
