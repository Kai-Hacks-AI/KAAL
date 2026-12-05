---
id: REQ6
guid: 0adf0dd6-3ebd-432e-81a1-7cc6f1501811
serves: [hosts/I2]
---

# REQ6 - Every kaal-hosts command follows the shared command contract

HOSTS uses the SHARES command contract through the SHARES library, one of the two permitted foundational dependencies, and holds no copy of its exit codes, result envelope or help. A command prints one JSON result (`schema` `kaal-shares/result@1`, `tool`, `kind`, `execution`, `outcome`, `diagnostics`, and its own `detail`) and keeps three dimensions apart and never merges them: execution (COMPLETED or ERROR), evidence outcome (PASS, FAIL or UNKNOWN) and, where there is one, a judgement conclusion, which is not an evidence outcome. It exits 0 for PASS or a completed judgement, 1 for FAIL (a finding, such as a refused tag), 2 for UNKNOWN (missing evidence, such as no key or no recorded App id) and 3 for ERROR (an execution problem: it could not run, or was misused). FAIL is a finding and ERROR is an execution problem. UNKNOWN never becomes PASS or FAIL, and an ERROR carries no evidence outcome. `kaal-hosts help`, `--help` and `-h`, and `help` or `--help` after any command, print plain-text help on stdout, exit 0 and print no result.
