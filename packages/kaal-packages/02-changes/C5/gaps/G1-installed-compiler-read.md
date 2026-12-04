---
id: C5-G1
guid: 93a43897-1587-49ec-af5e-692da54e4dea
targets: [18e08743-a34b-4095-9795-5c810be05c5d]
---

# G1 - Standalone installation is checked through the public interface

**Current:** The standalone-installation Case reads the installed package's `node_modules/typescript` for the compiler version.

**Target:** It reads the compiler identity from the Pick receipt and lists only what the installation leaves for the consumer.

A declaration only: no status and no Case pointer.
