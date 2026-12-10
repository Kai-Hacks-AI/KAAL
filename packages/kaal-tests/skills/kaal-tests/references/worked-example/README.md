# Worked example: run the real step, fake only the environment

`defective.sh` and `corrected.sh` are one small decision step in the shape of the publishing guard that failed live because of a jq slip. They differ in one parenthesis. Nothing here needs a kaal-tests command: only `bash` and `jq`.

The environment is faked: an `AUTHORIZATION` file you write, and a `GITHUB_OUTPUT` file for the step output. The behaviour under test, the shell and the jq, is the real text.

Run the three scenarios of the corrected step, each in a temporary directory:

| Scenario | Environment | Expected |
|---|---|---|
| Success | authorization with package, version and distTag | exit 0, and `decision=<json>` with that package, version and distTag in the step output |
| Failure | authorization without `distTag` | exit 1 (FAIL), no decision written |
| Inconclusive | no authorization at all | exit 2 (UNKNOWN), no decision written; never a pass |

Then run `defective.sh` with the successful environment. It exits 3, ERROR, with a `jq: error` and writes no decision: a program that cannot run is an execution failure, not a verification FAIL (the evidence did not say no, the step never got to judge). A Case that only checked that the file contains a `decision=` line would pass on the defective step; running it is what finds the slip.

The real instance is Engineering's TC613 for the publishing guard (CHG36).
