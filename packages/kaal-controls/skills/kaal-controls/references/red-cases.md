# Red Cases

A Case can be red on purpose. The ratchet judges a list of such Cases the way it judges any list of findings: the reds that are listed are accepted, and the list can only shrink.

`judgeRedRatchet({ complete, observed, baseline, previous })` in `scripts/red-ratchet.mjs` takes the Cases that are red as the findings of the ratchet (see `modes.md`) and gives the ratchet's own answer. It is pure.

- `observed` is a list of `{ id, state }`, with `state` RED, GREEN or UNKNOWN. A red is observed and never declared: RED means that a Case failed by its assertion in this run.
- `complete` is true only when every Case of the run was observed. It is stated, never assumed.
- `baseline` and `previous` are plain lists of unique Case ids: the list now and the last accepted one, read from the base and never from the change under review. A consumer hands over plain ids and keeps whatever else its file holds to itself.

## The answer

- A red Case that is not listed is `new-finding` and blocks.
- A listed Case that is green is a `stale-allowance` and blocks: the id leaves the list in the same change.
- A baseline that holds an id the previous one did not is `baseline-grew` and blocks.
- With no previous baseline the answer is UNKNOWN (`no-reference`): the first adoption is judged as in `modes.md`.
- A passing run carries `next`, the baseline to store. An empty baseline that stays empty passes, and the list is spent.

## UNKNOWN

UNKNOWN is never clean. An incomplete run (`run-incomplete`), a Case that ended before its assertion, a listed id that was not run (`listed-case-absent`: an id that is not in the run is not a resolved one), a malformed or repeated observation and a list that is not plain ids are each UNKNOWN and block.

## The shape of a list

The lists share one format, stated in [red-list.md](red-list.md).

## What is yours

Why a red is listed, who may add to the list, when, and in which file the list is kept are not the library's to say. Running the Cases, reading the list and acting on the verdict are the adopter's, and one control for each reason keeps those rules where they belong.

ART is the strategy for the reds a repository accepts, keeps and ends: who accepts, how the list shrinks and when none is left. See `art.md`.
