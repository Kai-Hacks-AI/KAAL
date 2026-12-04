---
id: REQ11
guid: 2294a123-7728-4f50-b160-c95740135772
---

A requirement Case tests the What through the public interface only, never the internals, so it stays stable when the architecture changes. For kaal-plans the public interface is what a consumer can use: the shipped planning reference and the `kaal-plans` command. A requirement Case neither imports nor reads a path under `13-source/`.

**Verified by:** P11 on this package, which finds no requirement Case that imports or names a path under `13-source/` or imports the own reference by path.
