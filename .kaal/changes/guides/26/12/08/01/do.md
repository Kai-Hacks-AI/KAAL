# DO - GUIDES adopts SHARES' `verify result`

TC24 (GAP1) is GREEN. All GUIDES Cases are GREEN (18 pass, the two block Cases read UNKNOWN without an Observer report).

## What changed

The vendored SHARES tarball is the one built from SHARES CHG4's DO head, and the lock follows. The Cases' conformance helper gives SHARES the command's last stdout line on standard input with the exit code (`kaal-shares verify result --exit <code>`), so GUIDES does the reading and SHARES does none. Pointers in Case comments name the new verb. `verify skill`, the rules and the Skill are unchanged.

## Supplier artifact (joint promotion)

- Supplier: SHARES CHG4 DO #4338, head `3519f7f49f678b8802a258c0996cc7e38b9168d4`, branch `claude/shares-chg4-do`. It must reach main in the same step as this Change.
- Built with the PACKAGES of that commit: `npm pack` of kaal-packages, a scratch consumer, `kaal-packages pick`, then `kaal-packages pack`.
- Pick `contentIntegrity`: `sha512-X46rkoof6cc351D4AnCZ+34J2SKLZk8ZRgJ/3XBzPbEp47fDJkUksebeU5Yvj52Nl3Z+1QndAhXib9rZkNAqqg==`
- Vendored tarball sha256: `6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501`; lock integrity `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==`.
- If SHARES' DO head changes before the promotion, the tarball and these digests are refreshed from the new head.

## Joint integration check

Before the promotion: with the SHARES DO merged and this Change on the same base, the GUIDES Cases run against the refreshed bundled SHARES. Done once here against the DO head; to repeat on the joint base.
