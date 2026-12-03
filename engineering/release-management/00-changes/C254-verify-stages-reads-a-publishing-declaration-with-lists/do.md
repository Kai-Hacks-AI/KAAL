# release/C254 DO

Amendment 1 (#3698, approved): the carried Case release/T1983 (release/C247) asserted the literal source line `` `refs/tags/${publishing.target}` `` that this Change replaces. Its Publishing assertion now asserts ``(publishing.targets ?? [publishing.target]).map((t) => `refs/tags/${t}`)``; its Promoting and parts assertions are unchanged; the title names Publishing's own declaration read.

## Where the edit lives: the SYNC's merge commit
T1983 reached `main` through release/C247 (#3523) and is **not in this collector**, and it cannot be placed here alone: it also asserts the parts line from C247's judge change, which only the merged tree holds, so on the collector alone it would fail. The edit is therefore a **resolution recorded in the merge commit of the SYNC (#3696)**, made explicitly where the two sides meet (a semantic conflict: no textual one). The resolution, in `00-changes/C247-verify-stages-reads-several-targets/T1983.test.mjs` of the merge result:
- the title ends `... leaves Promoting on its single target and Publishing on its own declaration read (release/C254)`;
- the third assertion is replaced by
  ``assert.ok(src.includes('(publishing.targets ?? [publishing.target]).map((t) => `refs/tags/${t}`)'), 'Publishing no longer reads its own declaration (targets ?? [target])');``
- the parts assertion and the Promoting assertion stay as they are.
Nothing else changes in the merge: no judge line, declaration, ruleset source or other Case.

## Check (on the merge result, by whoever makes the SYNC)
The Cases of 05-src/stages, wiring/rulesets, C35, C66, C168, C247 (T1982 and the edited T1983) and C254 (T2006 to T2008) pass. The unedited main version of T1983 fails on the same tree, which is the red the resolution removes; the edit is the only difference.
