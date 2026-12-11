# KHAIs Artificial Agent League - Prioritized Launch Agent Navigation System

## Why

Give an agent one standard for planning content, and one honest answer to whether a plan is ready to go.

## What

The planning reference and Skill state what a gap and a prerequisite say. `kaal-plans ready <change-dir> --results <results.json>` judges readiness from the Case outcomes an Observer reported: ready, not ready, or UNKNOWN. It writes no status.

## Where

Install the package and the Skill with an Installer; run `kaal-plans ready` from the consumer. The command needs Node 24 or later.
