---
id: REQ5
guid: a98a333a-3add-4808-901b-05aa8a20a739
---

A run takes a selection of arms: any non-empty subset of P, A and B, given directly (`--arms P,A,B`) or by name from a consumer-owned configuration file (`--config <file> --selection <name>`). The configuration contract is `kaal-reviews/config@1`: `selections`, a map from a name the consumer chooses to a list of arms. kaal-reviews defines no names, no stations and no policy of when a selection is used: that belongs to the consumer, which keeps its file in its own configuration folder. A selection that names an arm other than P, A or B, an empty selection, or an unknown name is refused. Only the selected arms run. A selection without A and B starts no agent, is deterministic, and the same state gives the same report. The report records the arms selected.

**Verified by:** A fixture agent that writes a marker file when started: `--arms P,A,B` leaves the marker and has cells for all three arms; `--arms P` leaves no marker and has P cells only; the same selection by name from a fixture config gives the same report as the same arms given directly; two `--arms P` runs on one state give identical reports; an empty or unknown selection is refused with nothing run.
