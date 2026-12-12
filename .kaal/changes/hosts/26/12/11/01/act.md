# ACT - HOSTS CHG24: HOSTS ships the standard Test "machinery only through HOSTS"

This retrospective covers [CHG24](../../../../../../../packages/kaal-hosts/02-changes/CHG24/plan.md): the PLAN and DO [#4893](https://github.com/Kai-Hacks-AI/KAAL/pull/4893). `findMachinery(subject)` and the command `kaal-hosts verify standard <subject-folder>...` read the source of each folder they are given and report every direct use of the operating system, Git, GitHub, npm and tar, with file, line and kind. No finding is PASS, a finding is FAIL, and what cannot be read or classified is UNKNOWN. The subject comes only from the arguments: HOSTS names no package and reads no list. TC90 and TC91 turned GREEN; REQ20 and TC98 prove it.

## Liked

- The standard Test is target agnostic by construction, and TC91 holds that: no `hosts.conf`, no package name in the source.
- The CPO's two reviews each produced an executable Test Case (documentation is not machinery; an unreadable directory never hides a finding), so the contract and the code now say the same thing.

## Learned

- Mentioning machinery is not using machinery. The first scan read string contents and flagged help text and example code; the fix tokenizes the source, so comments and string contents are never code, a module counts after `from`/`import`/`require(`, a program only as the argument of a spawn or exec call, and an address only as the target of a request call. Decide what "use" means in the requirement before choosing a detection method.
- A walk that fails on one directory must keep what it already found and report the problem. FAIL beats UNKNOWN beats PASS, in any order.
- A Test Case that needs an unreadable directory skips under an administrator and on Windows. It ran as a non-root user here; CI on Linux and macOS runs it.

## Lacked

- Detection is of source text and of literals: a program started through a variable, an address held in a variable or built from pieces, and a regular expression literal holding a quote are not seen. PASS holds for the declared detection scope only and is not proof that no machinery is used (CPO on #4893).
- No subject is wired: Engineering owns the list of subjects and the workflow, and the packages still carrying their own machinery migrate on their own plans.

## Longed For

- Engineering calling `verify standard` with real subjects, and the first real findings in PACKAGES and BOOTS.
- The library and command inside the Skill's `libs/` once the rc.2 reorganisation (CTO design) lands; the Cases use only the public interface, so that move changes none of them.

## Closed

The Change is closed on main by its DO. This ACT grants no wiring, release, tag, staging or publication.
