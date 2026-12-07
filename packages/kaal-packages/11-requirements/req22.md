---
id: REQ22
guid: f1df2337-9151-4eb1-bbbc-e3b6db438b65
---

# REQ22 - The PACKAGES suite is cheap to run and says which Cases are fast

Running the PACKAGES Cases does not repeat work that does not change between Cases. The tool under test is built and packed once per run and the Cases reuse it; a Case that is given a prepared tool tarball never builds one. Checking a tarball reads it a fixed number of times, however many files it holds. Every Case file is classified as fast or slow in one declaration, `11-requirements/suite.json`. A fast Case builds, packs and installs nothing, so the fast set can run on its own as the check for every change, and the slow set (the Cases that build, pack and install real packages) runs where its time allows. Classification changes no Case, no criterion and no behaviour of the tool.
