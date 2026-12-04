---
id: INT1
guid: 76b27b98-111f-4889-85c7-2338df98836e
---

# CHANGES = Changes Help Agents Navigate Goal Evidence System

- **Changes**: the move from current truth (main) to intended truth.
- **Help Agents**: an agent can carry a Change without a human tracking it.
- **Navigate**: step by step, PLAN → DO → CHECK → ACT.
- **Goal**: the target in the solution folders.
- **Evidence**: the Cases are the evidence that the goal is reached; a Change is done when they are GREEN.
- **System**: the container with its structure and id/guid.

An agent can place a Change in a package so that anyone finds where it lives, what it is made of, what each element is called and which Cases belong to it. kaal-changes declares that container. It does not say what the planning content inside it states (what a gap or a prerequisite says), which is another capability's content, and it never observes a run, judges whether a Change is blocked, ready or done, or imports another capability. The lifecycle across plan, do, check and act and the continuity of a Change through it are the container's to declare in time; rc0 declares the container, identity and Case placement only.

**Verified by:** an agent guided by the Skill places a Change that passes the conformance Cases K1 to K3. RH1 records the observed difference with and without the Skill, including no difference.
