# ACT - HOSTS CHG17: destination is not a HOSTS abstraction

This retrospective covers [CHG17](../../../../../../../packages/kaal-hosts/02-changes/CHG17/plan.md): PLAN [#4387](https://github.com/Kai-Hacks-AI/KAAL/pull/4387), PLAN amendment 1 [#4392](https://github.com/Kai-Hacks-AI/KAAL/pull/4392) and DO [#4394](https://github.com/Kai-Hacks-AI/KAAL/pull/4394). HOSTS no longer carries `readDestination`, `retrieveDestination`, REQ9, TC20, TC19 (the CHG6 change Case), the CHG6 GAP1 text or the fake registry fixture. Nothing else of the package changed.

## Liked

The removal was one narrow DO. TC55 (the Case of this Change) turned GREEN with it, and the package still builds and tests on Linux, Windows and macOS.

## Learned

- The PLAN named TC20 but missed TC19, a finished Change's Case that imports the same fixture. It became obvious only when the fixture was gone, and one amendment (#4392) fixed it. A removal PLAN should search every importer of what it removes.
- The destination need did not disappear: CHG9 BLK15 still names `kaal-hosts destination read`, and PACKAGES' Confirm needs the observation.

## Lacked

- BLK4 and BLK15 of CHG9 still name HOSTS destination reading. They need their own narrow amendment, which is not part of this Change.

## Longed For

PACKAGES takes the destination-read need into its backlog when it is in focus again.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
