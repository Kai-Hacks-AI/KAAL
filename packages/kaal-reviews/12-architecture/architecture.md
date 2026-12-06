---
id: ARCH
guid: 40718397-7edb-49e2-8592-c6de0c6edc8e
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **definition**, **scrubber**, **runner**, **reporter** and **guide**, as listed there.

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-reviews by installing the Skill and calling its command; the report JSON is the contract.

## Interfaces (roles, unnamed)

- **Evaluator** supplies the eval definition: the frozen tasks, keys and baseline of a rehearsal.
- **Observer** reads an arm's output and reports each row as GREEN, RED or UNKNOWN. The package's own Cases are observed by it too (arm P).
- **Runtime** starts a fresh agent session from a folder and an environment, and reports agent, model and runtime.
- **Judge** reads the report and decides whether the PR check passes. Not part of kaal-reviews.
- **Wirer** starts a run where the consumer's review ruleset says (the consumer's configuration holds the selection of arms per place) and acts on the result. Not part of kaal-reviews.
- **Consumer** owns its review ruleset and its configuration file (`kaal-reviews/config@1`), following the consumer-owned policy precedent of PACKAGES (`engineering/.kaal/config/publishing.json`). For KAAL, Engineering owns it.
- **Installer**, **Builder** and **Packer** place, build and pack the Skill and `dist`. Not part of kaal-reviews.

## Contract

`kaal-reviews/report@1`: arms selected, cells (arm, row, agent, model, runtime, digest, environment names, files, outcome) and rows (observed, baseline, relation). No import connects kaal-reviews to another capability.
