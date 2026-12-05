---
id: REQ6
guid: 0adf0dd6-3ebd-432e-81a1-7cc6f1501811
serves: [hosts/I2]
---

# REQ6 - Every kaal-hosts command follows the shared command contract

HOSTS adopts the SHARES command semantics without importing it. A command prints one JSON result (`schema` `kaal-shares/result@1`, `tool`, `kind`, `execution`, `outcome`, `diagnostics`, and its own `detail`) and exits 0 for PASS, 1 for FAIL, 2 for UNKNOWN (missing evidence, such as no key or no recorded App id) and 3 when it could not run or was misused. UNKNOWN never becomes PASS or FAIL. `kaal-hosts help`, `--help` and `-h`, and `help` or `--help` after any command, print plain-text help on stdout, exit 0 and print no result.
