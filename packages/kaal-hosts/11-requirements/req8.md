---
id: REQ8
guid: 14da22ee-0498-4785-a706-072c81357ad1
serves: [hosts/I3]
---

# REQ8 - HOSTS says what holds on the host it runs on

`kaal-hosts host` prints the facts about the host that differ between operating systems and that a Case may depend on. Each fact is established by trying it on that host, never by reading the platform's name, and is reported as holding or not holding with how it was established. The set of facts is closed and defined by HOSTS, and the first fact is `special-entries` (a FIFO and a listening Unix-domain socket can be placed in a directory tree). A fact that cannot be established is reported as unknown, never as holding. The command prints its result as the SHARES contract defines, with the facts in `detail`, and the same command answers on every operating system.
