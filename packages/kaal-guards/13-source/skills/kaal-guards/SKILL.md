---
name: kaal-guards
description: Find where protection applies, what it protects, which checks it uses and whether it is active, and trace a check back to its protection points, from declarations in files. Use when asked what is protected where, which protection uses a given check, or whether a protection is active.
---

# KAAL GUARDS

GUARDS keeps a register of protection points and answers from files, without opening every workflow. It reports facts and never interprets them. The authoritative statement is the command's own help:

```sh
npx kaal-guards help
```

## Ask the register

- `npx kaal-guards register [--subject <s>] [--at <where>] [folder]` lists each protection point: where it applies, what it protects, the checks it uses and whether it is declared active.
- `npx kaal-guards trace <check> [folder]` lists the protection points that use a check. A check no point uses is UNKNOWN, not an empty pass.

Read the result line (the contract is SHARES', see `npx kaal-shares help`) and its `detail`.

## Read the four facts per point

Declared, wired, active and demonstrated are separate. A declaration plus a wiring reference found in a workflow or ruleset source means wired, never active. Active and demonstrated stay UNKNOWN unless the consumer names an evidence file that records an observed fact for the point. A mention is not evidence. Report UNKNOWN as UNKNOWN; never round it up to active.

## Declare protection points

A folder holds a `guards.json` with `points`: id, subject, at, checks (id, kind, ref) and `active`. Optional `wiring`, `activation` and `demonstration` name files relative to the declaration. The check `ref` is opaque: GUARDS never runs it. Whoever owns the consumer policy and the wiring declares the points; GUARDS is never a required step.

## What GUARDS does not do

It does not judge, classify a check, execute a check, wire anything or read the live state on the platform.
