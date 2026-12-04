---
id: T4
guid: 39050b32-9d99-4e04-b070-dd3b922acbcb
verifies: [9011d41c-5e54-441a-b9e1-373efdb0f5ac]
status: UNKNOWN until Ship exists
---

# T4 - Ship requires verified prerequisites

Use a fresh local directory as the trial destination and the Pack record for expected artifact identity. Supply three fixture records:

- Consumer policy naming the directory, local delivery and a no-overwrite protection for the package version.
- Trial authorization binding package name, version and Pack integrity to the destination.
- A protection result for that destination and policy. Produce it by attempting a second write to an existing package-version entry in a disposable probe and recording that the existing bytes stayed intact.

With matching evidence, verify the destination receives the exact Pack bytes. Repeat in clean destinations with each prerequisite missing in turn, and with a failed or out-of-scope protection result. Each attempt must report the failed or missing check and leave the destination without a new artifact. These records are fixture evidence for the local trial.
