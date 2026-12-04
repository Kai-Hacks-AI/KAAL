# Architecture

## Components

- **observer** runs one test file under the runtime and captures its events (REQ1, REQ4, NFR4).
- **reporter** turns the events into the versioned report: leaf tests, GREEN/RED/UNKNOWN, execution problems apart (REQ2, REQ3, NFR1, NFR2, NFR5).
- **guide** is the Skill and its `references/report.md`: how an agent runs it and reads the report (REQ5).

`lib/` holds observer and reporter logic and is internal to the skill. Nothing imports it (NFR3).

## Dependencies (named)

- Supplier: Node >=24 (the runtime that provides the test events). Not yet proven on 24 (see P5).
- Consumer: none. CONTROLS or any other capability composes with kaal-tests only by taking its JSON, never by importing it.

## Interfaces (by role, not named)

- **Test Author** supplies an ordinary test file.
- **Installer** puts the shipped skill into a consumer (not owned here, see P3).
- **Agent** runs the command and reads the report.
- **Judge** takes the report as data and decides; it is not part of kaal-tests.

## Where the report goes

The report is the contract: schema, counts, per-test result, execution problems. It is the only public surface besides the command.
