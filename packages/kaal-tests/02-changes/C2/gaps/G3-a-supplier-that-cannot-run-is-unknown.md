---
id: G3
guid: e6237cf9-0c34-4bf4-9930-529df3d16622
targets: [5f769fd5-48aa-4224-b110-4bca8fa9faf9]
---

# G3 - a supplier Case that cannot run is UNKNOWN

**Targets:** NFR5

**Current (main):** The block Cases are RED when a supplier's own dependencies are not installed, for example B1 without `npm ci` in kaal-packages.

**Target:** A block Case classifies a supplier Case as GREEN, RED, or UNKNOWN when the supplier declares dependencies that are not installed. A runnable Case that fails is still RED.
