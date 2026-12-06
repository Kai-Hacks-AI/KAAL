# Architecture

## Components

Each component is a file in [components/](components/), with `id` and `guid` in its frontmatter.

- **observer** runs one test file under the runtime and captures its events (REQ1, REQ4, NFR4).
- **reporter** turns the events into the versioned report: leaf tests, GREEN/RED/UNKNOWN, execution problems apart (REQ2, REQ3, NFR1, NFR2, NFR5).
- **tracer** reads the frontmatter of targets and Cases and reports which Cases verify which target with their outcomes, the targets without a Case and the dangling links (REQ6, REQ7, REQ8).
- **guide** is the Skill and its `references/report.md`: how an agent runs it and reads the report and the trace (REQ5).

`lib/` holds the observer, reporter and tracer logic, written in TypeScript, and is internal to the skill. Nothing imports it (NFR3).

## Identity and tracing

Every target (requirement, intent, component) and every Case carries frontmatter with an `id` for readability and a `guid` (a random UUID, minted once, never changed) for machinery. A Case carries it in a leading `/*--- ... ---*/` comment, with `verifies: [guid, ...]`. Links always use the guid. The tracer reads the frontmatter and never runs the Case.

## Dependencies (named)

- Supplier: Node >=24 (the runtime that provides the test events and runs TypeScript with erasable syntax directly).
- Consumer: none. CONTROLS or any other capability composes with kaal-tests only by taking its JSON, never by importing it.

## Interfaces (by role, not named)

- **Test Author** supplies an ordinary test file.
- **Installer** puts the shipped skill into a consumer (not part of kaal-tests).
- **Agent** runs the command and reads the report.
- **Judge** takes the report and the trace as data and decides whether a target is met; it is not part of kaal-tests.
- **Observer** is an interface a consumer defines for the observation it reads: per Case guid, GREEN, RED or UNKNOWN. kaal-tests meets it by the shape of its trace, owns its own implementation, and imports nothing from the consumer (REQ9).

## Test model

kaal-tests declares the model every package follows (REQ10): TC Test Case, TS Test Suite, TP Test Plan, TF Test Fixture and TR Test Run, with TP n:m TS n:m TC and TF and TR at any level. rc0 implements the Case only.

## Where the report goes

The report and the trace are the contract: schema, counts, per-test result, execution problems, and per target the Cases that verify it with their outcomes. It is the only public surface besides the command.
