---
id: GAP1
guid: da3a8e5e-b708-43df-b597-c6e6c172b851
targets: [dd0dab4e-3d9f-4f7c-91b7-a22180be2be8]
---

# GAP1 - Cases do not say what they target

**Current:** No Case of HOSTS declares which abstraction of HOSTS it touches or which target (fake or real) it supports.

**Target:** A Case that touches `os` or `github` declares `hosts: abstraction` and `target` in its front matter.

A declaration only: no status and no Case pointer.
