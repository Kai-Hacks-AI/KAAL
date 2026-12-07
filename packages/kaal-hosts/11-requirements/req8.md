---
id: REQ8
guid: 14da22ee-0498-4785-a706-072c81357ad1
serves: [hosts/I3]
---

# REQ8 - HOSTS says what holds on the host it runs on

`kaal-hosts host` prints the facts about the host that differ between operating systems and that a Case may depend on. Each fact is established by trying it on that host, never by reading the platform's name, and is reported with one of three states and how it was established. `holds`: the trial succeeded. `does-not-hold`: the trial was carried out and the host refused it, which is an established non-applicability. `unknown`: the trial could not be carried out or ended inconclusively (a needed tool is missing, the temporary folder is unusable, the failure is not a refusal of the thing tried). Unknown is never reported as holding and never as not holding, so missing evidence cannot reduce what a Case covers.

The set of facts is closed and defined by HOSTS. The first fact is `special-entries`, and it promises both things its name stands for: a FIFO and a listening Unix-domain socket can be placed in a directory tree. Its report names each, as `fifo` and `socket`, with their own state and evidence. The fact holds only when both hold, does not hold when either is refused, and is unknown otherwise, so a half-established fact is unknown. The command prints its result as the SHARES contract defines, with the facts in `detail`, and the same command answers on every operating system.

A refusal is recognised only by a named refusal of the very thing tried: an operating system error that says the operation or the address family is not supported or not permitted for it. Any other failure is unknown, however it looks: a disturbed trial (an address in use, a name too long, no space, no memory, an unusable folder), an error HOSTS cannot classify, and an error message alone, because an error message does not show that the host lacks the capability. The result of the command follows the evidence: it is UNKNOWN when any fact is unknown, because the host evidence is then incomplete, and it is a pass only when every fact is established as holding or as not holding.

HOSTS names no operating system, so what a host reports is what trying shows there. A host that cannot carry out a trial (a Windows host without a `mkfifo` it can run, for example) reports `unknown` for that part, and that is the correct, complete answer of that host. A Case about a fact is verified by agreement with trying it on the same host, so it is GREEN on every operating system whether the fact holds, does not hold or is unknown there; only a disagreement is RED. What a consumer does with an unknown fact (a Case that depends on the fact is UNKNOWN there) is the consumer's, and the `host` command itself stays UNKNOWN while a fact is unknown.
