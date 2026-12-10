# @kaihacksai/kaal-shares

The common KAAL command contract.

- Exit codes: `0` PASS, `1` FAIL, `2` UNKNOWN, `3` ERROR (an execution problem; FAIL is a finding).
- One result line on stdout, schema `kaal-shares/result@1`, keeping execution status, evidence outcome and judgement conclusion apart.
- `help`, `--help` and `-h` for every command.

```js
import { createResult, exitCodeOf, serialize } from '@kaihacksai/kaal-shares';
const result = createResult({ tool: 'my-tool', kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS' });
console.log(serialize(result));
process.exitCode = exitCodeOf(result);
```

`kaal-shares verify result [--exit <code>]` verifies that one result, read from standard input, conforms to the contract. `kaal-shares verify self` tests the installed SHARES by running the Cases it ships.

An Agent Skill ships beside the library at `skills/kaal-shares/SKILL.md`: it guides an agent to make a command conform and to check it, by reference to this package.
