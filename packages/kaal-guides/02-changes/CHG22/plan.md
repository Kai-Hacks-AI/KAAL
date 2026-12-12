
## Amendment 1: permanent verification at ACT (CPO review of the DO #4984)

TC80 and TC81 are change Cases: they die with this Change, and REQ6 must not keep pointing at them. The CPO asked that the ACT remove those temporary links from REQ6 on retirement and preserve the permanent verification. The ACT therefore does the following, and nothing else:

- **A permanent Case, TC83**, in `11-requirements/test-cases/` (`TC83-consumer-agents.test.ts`, verifying REQ6), holds the same four tests as TC80 and TC81 unchanged in what they assert (the declaration, the two files differ, each file's links resolve where it is read). They are GREEN on the DO head, so there is no RED to show; the move changes where the verification lives, not what it verifies.
- **TC80 and TC81 are retired** (`retired.md` with their guids, their files removed), as CHG18 retired TC63 and CHG20 retired TC71.
- **REQ6** links TC83 in place of TC80 and TC81.

No product code changes. Nothing is waived.
