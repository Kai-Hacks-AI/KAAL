---
id: REQ26
guid: 95b75376-4ce9-4154-b4f4-7de77cfb0df1
---

# REQ26 - A check that did not run says so, with the reason the host gave

When `verify skill` cannot get results from its rule suite, the result is an ERROR execution that names what happened: the suite did not run (`RULES_DID_NOT_RUN`), with the error the host reported for it, is told apart from the upstream validator being unavailable (`VALIDATOR_UNAVAILABLE`). The reason is carried in the result, not only in an inherited error stream that a consumer reading standard output never sees.
