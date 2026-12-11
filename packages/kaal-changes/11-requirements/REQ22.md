---
id: REQ22
guid: 24b16c3d-e957-42b6-93f3-e8eb95023f72
---

A Change is of a type, aligned to ITIL: `normal` (PDCA, new content), `standard` (a pre-approved template whose shape can be checked) and `emergency` (the hotfix, named and with no template yet). The record `change.md` may state `type`; where it is absent the Change is normal, and no Change that exists is rewritten. A standard Change states the `template` it follows, and the only template of CHANGES is `wire`. Kind and type stay apart: the kind of the record is `change`, its type is the variant. The public check reports a fact with rule REQ22 whose `element` is the path of the record, whose `found` is the `type` it states and whose `expected` is "normal, standard or emergency", for a `type` that is none of them; and one whose `found` is the template it states (or none) and whose `expected` is "a template of CHANGES (wire)", for a standard Change whose `template` is missing or unknown. A record with no `type`, or with a known type and template, yields no fact.
