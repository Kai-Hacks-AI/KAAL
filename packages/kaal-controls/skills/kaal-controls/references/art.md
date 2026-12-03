# ART: Accept RED, Reduce RED, Terminate RED

A Case can be red on purpose, and a Case can be red because of a defect that nobody intended: not every red is chosen, and ART does not assume that it was. ART is the strategy for them, and it is one strategy: a red is accepted by explicit authorization, the accepted list only gets smaller, and in the end no red is outstanding. It does not depend on why a Case is red, which kind of red it is, the repository or the delivery process.

## The three Controls

- **Accept** (preventive, on a change to the accepted list). Risk: a red that nobody authorized becomes part of the accepted list. Evidence: the list now, the last accepted list, and the fact whether this list may grow now. Verdict: from `judgeAcceptStep` in `scripts/lib/art.mjs`, PASS, or FAIL with `unauthorized-growth` listing the added ids, or UNKNOWN when the fact is absent, never a pass. Only an added id needs the authorization: an id that the last accepted list already holds is carried and is not asked again, and it is carried only while what it was authorized for is unchanged. The consumer who knows the authorized reference or scope leaves an id whose authorization context changed out of the last accepted list, so that it counts as added and is asked again; the library knows no kind and checks no context.
- **Reduce** (preventive, at the run). Risk: the accepted list grows, or keeps an id that is resolved. Evidence: the observed Cases, the list and the last accepted list. Verdict: from `judgeRedRatchet`, described in `red-cases.md`; a red that is not listed, a listed Case that is green and a list that grew each block. This Control is not repeated for Accept, and Accept does not judge the observed run.
- **Terminate** (preventive, at the end of the scope). Risk: a red is left outstanding when the scope is closed. Evidence: whether the run was complete, and the observed Cases of the scope. Verdict: from `judgeTerminated`, PASS when the run is complete and no Case in scope is red, FAIL with `outstanding-red` listing them, UNKNOWN when the run is incomplete, malformed or observed nothing. An empty scope is never a verified empty one.

The three Controls judge: each gives a verdict and blocks nothing itself. Whether a verdict prevents anything depends on what the consumer configures and wires to act on it, and where that wiring is enforced. Until then the Control is declared and judged, and what it prevents is unobserved.

You hand over plain ids and facts. The authorization fact is one answer for the whole list, true only when you know the list may grow now, and the library never reads a record to find it.

## Kinds of red

A kind of red is a reason why Cases are red together, with an owner. ART does not name any kind and does not know how many there are: it is one generic concept, "a kind of red", and each kind has its own list, its own owner and its own authorization context. The owner of a kind defines why its Cases are red, its scope, who gives the authorization and when, and where the list is kept, and the owner of an instance sees that the three Controls run. Kinds that are established by name and place can be found by a consumer; a kind that is not needs an explicit integration by the consumer.

A kind that accepts a Control that fails is not a kind that accepts a defect. Accepting that a Control fails leaves the Control FAIL, flagged ACCEPTED, and the acceptance covers only the failure that was named; it never turns the result into a pass. A kind that points at a recorded defect takes its state from the observed outcome of its Cases and from nothing stored about the defect. They are different lists with different authorization, kept in different places, and neither reads the other.

Cases own their references to what they verify. The reverse relation is computed and never kept as a second list.

Every Case runs, and its observed outcome is what is judged: a red stays red, nothing skips it, nothing inverts it, and UNKNOWN is never an acceptable failure. Judging an observed outcome against what is accepted is Controls', and running and reporting it is not.

## What is yours

Why a red is accepted, who gives the authorization and when, where the list is kept, the scope, and acting on the verdict are yours. The lists share one format, stated in [red-list.md](red-list.md). Running the Cases and reading a list are yours through the hosting layer.

## Standing alone

ART is independent of every other strategy and prescribes none. UNKNOWN never becomes a pass.
