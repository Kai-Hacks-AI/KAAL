---
id: INT1
guid: a4e416c9-fc3a-4ce4-af62-353b76863208
---

# PRIORITISES orders competing investments, on its own

Many candidates compete for limited capacity: Products, Releases, Changes, ideas. PRIORITISES answers one question on its own: in which order should they be taken, by a method the consumer selects, from what each candidate declares. Criteria and method are consumer policy; value over cost is the first supported method, not the definition of prioritisation. It needs no peer capability; the only KAAL dependency it takes is SHARES, the common command contract, which it consumes for results, exit codes and help instead of reimplementing them; its input is plain candidate files and its output is a deterministic order, or UNKNOWN when what the selected method needs is missing. What a candidate is, and who may decide, stay with the consumer: product priorities belong to the Owner/CPO and technical design to the CTO, and PRIORITISES only orders what they declare.

Distinct from STRATEGISES (strategic direction), CURATES (backlog ideas) and PLANS (the common planning artifact). The agreed planning hierarchy (Product Portfolio Plan, Product Plans, Release Plans, Change Plans) is **consumer context**: a consumer such as Engineering composes PRIORITISES with the plan capabilities to order the candidates of any level (provisionally under `engineering/prioritises/`, unnumbered). PRIORITISES takes no dependency on them, and knowing that hierarchy is not part of its job.

**Verified by:** running the built `kaal-prioritises order` on a set of candidates that has no KAAL context at all, then composing it with a consumer's plans (Engineering, later).
