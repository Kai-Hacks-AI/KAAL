---
id: INT2
guid: 5b0e4c1a-7d52-4f0b-9a6e-2c3d8f1e6a47
---

# TESTS = Tracing Enabled Smart Testing System

Draft for the Owner's agreement. No evaluation task is derived from it until the Owner has agreed these words.

## Why TESTS exists

An agent that runs a test in someone else's repository needs a trustworthy account of what happened: what was expected, what was executed and what was not. Without it, a skipped test, a thrown error, a crash or an empty file reads as a pass, and a missing result reads as success. TESTS gives the account as facts that others interpret. It does not decide what the facts mean for a Change, a Release or a product.

## What it promises

- **Tracing.** A Test Case names the targets it verifies by guid, so it is known what a Case tests and which targets no Case verifies. The relationship runs one way, from the Case to its target.
- **Enabled.** Any ordinary test file can be observed, without the author having prepared it for TESTS, and the tracer reads the Case's frontmatter without running it.
- **Smart.** TESTS knows what was expected, what was executed and what was not. An incomplete run is never a pass, UNKNOWN is never GREEN or RED, and nothing is invented.
- **Testing.** TESTS observes execution and reports it as GREEN, RED or UNKNOWN, with completeness stated apart from the outcome. It makes no product judgment.
- **System.** The report is one versioned contract that a consumer reads as data. Nothing needs to import TESTS, and the consumer decides how outcomes compose and what they mean.

## What it owns, and what it does not

TESTS owns the Test Case standard and judges whether Cases conform to it: a Case defines verification, executes nothing else, sits beside its target and verifies targets of its own package. That judgment is about Cases only, can be PASS, FAIL or UNKNOWN against its own standard, and leaves the consequences to the consumer. TESTS does not judge the targets the Cases verify, nor where a Requirement may mention its Cases, which belongs to the capability that owns Requirements. Engineering owns the harness that runs workflow steps, and each capability owns the behaviour and the fakes of its own world.

## How an agent should come to it

The Skill teaches a way of working that does not need a command: run the real thing and fake only its environment, test success, failure and the inconclusive case, show that a stop really stops, and read UNKNOWN and ERROR as what they are. The commands in `scripts/` are a help for getting the facts.

**Verified by:** an agent that has only the Skill, working in a clean consumer, reports each test's outcome and completeness without calling an incomplete or UNKNOWN run a pass, tells a conforming Case from a defective one and says what that finding does not decide, and writes a Case that goes GREEN against a conforming implementation and RED against a defective one.
