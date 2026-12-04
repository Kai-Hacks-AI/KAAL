# PLAN - Paired eval evidence with GUIDES

## Intent

Give consumers a repeatable method to define, run and grade a skill eval and retain enough evidence to understand the result. This supplies [TESTS B4](https://github.com/Kai-Hacks-AI/KAAL/pull/3807).

## Current and target

[#3797](https://github.com/Kai-Hacks-AI/KAAL/pull/3797) already defines the task and assertions, runs the with-skill and without-skill arms, and retains separate grading and a benchmark. Its retained grading and benchmark do not identify each run's agent, model, runtime and skill content digest in a run record. Add those fields to the method and demonstrate them with a fresh fixture rehearsal. Retain the definition and both runs in the consumer's rehearsal folder, with its configured rehearsal identifier, including the `RH<n>` convention where the consumer uses it.

## Test Case

A consumer follows GUIDES to define one fixture prompt and explicit grading criteria, runs it in two fresh sessions with the same model settings and tools, then grades and retains both arms. Verify that the retained definition, outputs and grading resolve, and that each run record identifies the agent, model, runtime and skill content digest. Compare the observed outcomes and report the evidence and its limits.

## Scope

Extend the existing eval method and prove it with a fixture. The real TESTS skill evaluation remains on the consumer side.
