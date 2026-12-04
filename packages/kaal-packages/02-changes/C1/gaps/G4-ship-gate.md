# G4 - Ship gates delivery

**Current:** The skill tells the agent when to stop. There is no verified delivery through the proposed interface.

**Target:** Ship sends the verified Pack bytes only when the delivery prerequisites are confirmed.

**RED case T4:** Use a fresh local directory as the trial destination and the Pack record for expected artifact identity. Supply three fixture records:

- Consumer policy naming the directory, local delivery and a no-overwrite protection for the package version.
- Trial authorization binding package name, version and Pack integrity to the destination.
- A protection result for that destination and policy. Produce it by attempting a second write to an existing package-version entry in a disposable probe and recording that the existing bytes stayed intact.

With matching evidence, verify the destination receives the exact Pack bytes. Repeat in clean destinations with each prerequisite missing in turn, and with a failed or out-of-scope protection result. Each attempt must report the failed or missing check and leave the destination without a new artifact. These records are fixture evidence for the local trial.

**Trial needs:** B2, B3.
