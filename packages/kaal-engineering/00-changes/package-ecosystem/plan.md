# PLAN - KAAL TESTS

## Why

Give Engineering's agents a standalone way to run one consumer-provided test and see its result.

## What

`@kaihacksai/kaal-tests@0.0.1-rc.0` is an independent npm package with no dependencies on other KAAL packages. Its README gives the full name **KHAIs Artificial Agent League - Tracing Enabled Smart Testing System**. One executable provides `kaal-tests init` and runs one consumer-provided test.

## Where

Follow KHAI-CVI's scoped npmjs distribution approach. `init` deploys the capability under the consumer's `.kaal/`. For minimum BASS, the consumer's agent instructions lead to the deployed skill, which points to the executable.

## Test Case

Pack and locally install the RC in a clean Engineering consumer with no other KAAL packages. Verify the package name, version and README, run `kaal-tests init`, then follow the consumer's agent instructions to find the deployed skill, run one supplied test and see its result.
