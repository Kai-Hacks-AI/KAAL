# C61 do

Red to green: T1923 (F255) was RED (`os-need.json is absent`); it is GREEN with `engineering/placement/os-need.json`: 50 Hosting test files, each once, with `platforms`, `classification` and `confidence`.

**Observation, not proof.** The classification is read from file shape by counting platform-specific signals (symlink, win32, darwin, process.platform, fifo, sockets, child processes, chmod, CRLF, reserved names), `npm pack/install/ci` and file reads. Every entry is `confidence: estimated`. Nothing has been run per platform, so no file is proven platform-independent. Because of that every entry keeps all three platforms as its required set: this DO reduces nothing and changes no run. A file's set may shrink only by an `observed` entry from the second DO (a run per platform on a throwaway branch), and even then an observation on one run is not a proof of independence.

The counts by classification are the heuristic's own and are labelled so; they are not the trial's savings estimate, which stays a low-confidence estimate.

No `ci.yml`, matrix, schedule, ruleset or WIRE change. The daily full run and any move of a file to another job stay Release's, after the 2 December delivery, each with its own go.
