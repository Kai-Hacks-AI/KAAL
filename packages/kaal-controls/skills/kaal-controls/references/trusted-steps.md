# Trusted steps

`judgeTrustedSteps({ complete, steps, trust })` says whether every recorded step was done by an actor that is declared for it. It is pure: it reads no history and holds no credential, so the caller hands over the steps and states `complete: true` only when every step was read.

A strategy leaves some steps to an automated identity: tightening a ratchet after a change shrinks it, gathering a census, correcting drift. Each recorded step is `{ id, strategy, action, actor }`. The declaration, `trust`, is a list of `{ strategy, action, actor }`: who may do which action of which strategy. A step is trusted when the declaration holds exactly its strategy, action and actor. Each step is judged on its own, so one trusted step never covers another.

The answer is:
- `PASS`: every step is trusted, also when there are none.
- `FAIL`, with one finding for each step that is not: `untrusted-actor` when the declaration names that action for other actors, `undeclared-step` when it names that action for no one.
- `UNKNOWN`, with the cause: an incomplete or unreadable list, a repeated id, a repeated declaration, or a step whose actor is missing. UNKNOWN is not trusted.

An actor is a name that the caller reads from the platform's own record of who did the step. The library never verifies an identity, acquires one or holds a credential. The identities, their permissions and the declaration are the setup's. A trusted step is not an authorization: a correction of drift is still judged afresh just before it acts, a live item that no declaration names is never corrected, and no trusted step changes a wiring, a flag or a publication.
