---
id: REQ8
guid: c05d611a-95f8-4168-a14c-683c7600b48b
---

# REQ8 - Basic help

`kaal help`, `kaal --help`, `kaal -h` and `kaal` without arguments print a basic help to standard output and exit 0. The help names every command BOOTS provides (`init`, `init <package>`, `list`, `place` and `install`) with its usage, and every one of these invocations exits 0. An unknown command prints a short error that points to `kaal help` on standard error and exits non-zero, and does nothing else. The help is BOOTS' own and does not depend on any registered package.
