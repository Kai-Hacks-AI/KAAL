# @kaihacksai/kaal-guards

A register of protection points. A folder declares its protection points in `guards.json`; GUARDS answers, from files and without opening every workflow, where a protection applies, what it protects, which checks it uses and whether it is active, and traces a check back to its protection points.

```sh
npx kaal-guards register [--subject <s>] [--at <where>] [folder]
npx kaal-guards trace <check> [folder]
npx kaal-guards help
```

Facts only: GUARDS never judges, classifies or executes a check. Per point it reports four separate facts (declared, wired, active, demonstrated); active and demonstrated stay UNKNOWN without evidence the consumer names. The result contract is SHARES': `npx kaal-shares help`.
