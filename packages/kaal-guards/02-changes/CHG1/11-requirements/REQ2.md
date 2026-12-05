---
id: REQ2
guid: 50a5b436-219f-4d81-8a61-219ebe339a91
---

The report states facts only: each guard's exit code and output are passed through unchanged, and the run exits non-zero when any guard exited non-zero. There is no verdict field.

**Verified by:** A passing and a failing guard; the failing exit code and output appear unchanged and the run exits non-zero.
