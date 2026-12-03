# Independence expectation: Testing

The planned outer tests live in `packages/kaal-core/test/plan/independence-expectation.test.mjs`. They are immutable to DO and CHECK. They run in their permanent position and, under ART, are executed unconditionally with RED observed as RED; until the transition lands they are run directly, as today, with no new skip, rename or inversion.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2313: `payload/core/Independence.md` states the independence expectation (Foundation and Hosting excepted and utilized rather than reimplemented, Foundation may depend on Hosting, third-party allowed when licensing is acceptable under the applicable policy, optional utilization allowed, standalone operation preserved, no hidden hard dependency) and CASE names it | core/F161, core/A81 | Requirements |
| core/T2314: the Definition states the documentation expectation (complementary value, how to use it, standalone running, each discoverable through the product's Skill) and that no word, path or repository name is forbidden | core/F162, core/A81 | Requirements |
| core/T2315: the judge finds `dependency` for a dependency, dev dependency or import of another product other than Foundation or Hosting, accepts Foundation and Hosting (and Foundation on Hosting), and finds `hidden` for a used product with no declared dependency, accepts an import marked optional, finds `reimplemented` for functionality Foundation or Hosting supplies | core/F161, core/A81 | Requirements |
| core/T2316: any fact not supplied is UNKNOWN, never PASS; a document that uses the word KAAL is not a finding by that fact; a product lacking the value, usage or standalone statements, or not stating them in its Skill, is a finding | core/F161, core/F162, core/N38, core/A81 | Requirements |

## RED evidence

At `core/C337` all four are RED: the Definition and the judge do not exist.
