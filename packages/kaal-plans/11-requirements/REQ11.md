---
id: REQ11
guid: 2294a123-7728-4f50-b160-c95740135772
---

A requirement Case tests the What through the public interface only, never the internals, so it stays stable when the architecture changes. For kaal-plans the public interface is what a consumer can use: the shipped planning reference and the `kaal-plans` command. The rule is Skill guidance in the planning reference and is checked in review, not by scanning source paths.

**Verified by:** review of the requirement Cases against the public interface, recorded in a review under `20-learnings/reviews/`, and by the planning reference stating the rule.
