---
id: REQ6
guid: 0adf0dd6-3ebd-432e-81a1-7cc6f1501811
serves: [hosts/I2]
---

# REQ6 - Every kaal-hosts command follows the SHARES command contract

HOSTS uses the SHARES command contract through the SHARES library, one of the two permitted foundational dependencies. Every kaal-hosts command prints its result, and exits, as that contract defines, and HOSTS restates and copies none of it: not the vocabulary, not the exit-code mapping, not the help shape. Capability-specific detail travels in the result's own detail field. `kaal-hosts help`, `--help` and `-h`, and `help` or `--help` after any command, answer with the contract's help.
