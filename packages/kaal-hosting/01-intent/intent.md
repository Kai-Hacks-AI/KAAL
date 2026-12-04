# Hosting: Intent (why)

This is Hosting's product contract: what the `@kaihacksai/kaal-hosting` package promises, in five parts. [Intent](intent.md) says why; [Requirements](requirements.md) says what; [Architecture](architecture.md) says where each function lives; [Testing](testing.md) says how each promise is checked and where; [Limitations](limitations.md) says what Hosting does not establish. How to use Hosting is in the package's README.

Every identifier is written as `hosting/<type><number>`: Intent (I), Requirements, Functional (F) and Nonfunctional (N), Architecture (A) and Test Cases (T). Numbers are stable and are never reused. A gap in the numbering is an identifier that belongs to how Hosting is engineered or published, not to the product.

## Purpose

Hosting is the host-facing KAAL Extension: it enables KAAL to operate within its host environment. It provides the filesystem operations KAAL needs and the running of installed commands, with the same guarantees on Linux, Windows and macOS. Anything above Hosting states the operation it needs; how the host realizes it is Hosting's concern. Hosting knows paths, bytes and commands only; what the files mean is KAAL Core's concern.

Hosting is also KAAL's one operating-system boundary. It is the only capability whose code, and whose tests, may differ between hosts, and it gives every other capability the means to find out where it reaches past that boundary.

## Intended outcomes

Requirements trace back to these identifiers.

### Operating on the host

- **hosting/I12.** KAAL reads, publishes and populates directories, inspects paths and runs installed commands through Hosting alone, with one meaning on every supported host. A name that some host cannot hold faithfully is refused on all of them, so what one host writes stays portable to the others, and nothing Hosting reads or writes lies outside the directory it was given.

### Guarded file reconciliation

Hosting's `update` only publishes a new directory, and `initialize` only fills an empty one. Neither can replace or remove an individual file in a directory that already holds other people's work, such as a repository. `reconcile` can.

- **hosting/I1.** KAAL can bring individual files in a directory to a planned state, writing, replacing and removing them, and never overwrites or removes a file that, when the reconciliation checks it, is not what the plan expected. A change made after that check by a writer that does not use Hosting is outside this guarantee.
- **hosting/I2.** A reconciliation applies all of its changes, or, when Hosting observes a failure while applying, none of them, and it reports the outcome of every one. This is rollback on observed failure. It is neither atomic across a crash nor isolated from readers or from writers that do not use Hosting (see [Limitations](limitations.md)). When the host also refuses the rollback, Hosting says so, distinctly from a rollback that succeeded, and never loses a file it displaced: it keeps every original it could not put back where the caller can recover it.
- **hosting/I3.** Whoever plans a reconciliation states only paths, bytes and intent. How the host realizes it, executable modes included, is Hosting's concern, so nothing above Hosting knows the OS.
- **hosting/I4.** A caller can make a reconciliation depend on files it relies on but does not change, such as files it read to verify a plan. The reconciliation then applies only if those files are still as the caller read them, and it never touches them.

### A product its consumer can verify

- **hosting/I5.** A consumer installs Hosting from the registry as `@kaihacksai/kaal-hosting` and uses it through that name alone, with the same interface and guarantees as today. Nothing in KAAL still reaches Hosting by its old name.

- **hosting/I6.** A consumer verifies that the Hosting they installed keeps its guarantees on their host, with one documented command, with no KAAL checkout and nothing installed beyond Hosting and its runtime dependencies. The run exercises the installed copy, leaves the consumer as it was, names what it exercised, and ends in one of three results: verified, failed or cannot verify.
- **hosting/I7.** The installed package is a complete, intelligible product. It carries its Intent, Requirements, Architecture, Testing and Limitations, and the Test Cases for what it promises, in each loop it owns. They are authoritative in the package and usable without this repository.
- **hosting/I9.** Hosting exposes exactly the package interfaces its Architecture declares and supports, no more and no fewer, and each one it exposes ships and loads. The test that guards this takes the permitted interface from the Architecture, never from the candidate's own `package.json`, so an undeclared entry cannot authorize itself, and an approved extension needs no edit to the test.

### The operating-system boundary for every other capability

- **hosting/I8.** Every capability other than Hosting can find out, with traceable evidence, where its production or test code couples to a particular platform instead of going through Hosting. That covers a branch on the operating system, a test registered, skipped or weakened by platform, and a direct host-specific API that Hosting should mediate. Production code that asks the host which platform it is, or uses a host-specific API, fails a Test Case. A platform decision in test code is put to a reviewer, who decides whether it is legitimate fixture setup or prohibited weakening. Legitimate setup is reported apart from assertion dilution, a test registered or an assertion made by platform stays visible even when acknowledged, and each capability corrects its own code.
- **hosting/I10.** No capability other than Hosting names an operating system, in its code, its tests or its applicability. Where a case genuinely needs something only some hosts have, it names a host fact that Hosting defines. Hosting establishes on each host, by trying, whether that fact holds, gives the fixture, and states the evidence per host in a guide a reviewer can check. Hosting's audit finds every applicability scoped by platform outside the boundary, every host exception that names an unknown fact or lacks a reason, evidence or a registered case, and every case a platform decision selects or weakens. It puts every host exception to Review. So a case is either the same on every host or visibly not applicable for a reason Hosting established, never silently omitted or weakened.

## Boundaries

- Hosting knows paths, bytes and commands. What a file means, and which files a plan writes, keeps or prunes, are its caller's (KAAL Core's).
- Hosting depends on no other KAAL package. Other capabilities depend on it; a capability inspected by its conformance suite never does.
- Hosting defines what its conformance suite finds, tests and asks. Review decides each judgment, Testing decides how a result is counted, and each capability corrects its own code.

## Agent-facing use

- **hosting/I14.** A consumer, human or agent, can discover and use the installed Hosting product to read, initialize, update and reconcile files, execute installed commands, and interpret verification and boundary findings without a KAAL checkout. The agent-facing Skill guides use of the same public contracts as the Bare API. It neither reimplements host operations nor grants authority to change the consumer's files.

- **hosting/I15.** Anyone can aim Hosting's Boundary Check at any file or folder and get, with no framework and no dependency on the inspected code, one finding for each source line that holds platform logic, with the place, the rules and classes it hit, and the question a decider must answer. The check reports and never decides. A decision on each finding is recorded by its owner, outside Hosting. Hosting's own Boundary Check is not applicable, because Hosting is the boundary, and that is declared, not silent.

## Seeing a directory tree and working in a throwaway directory

- **hosting/I16.** KAAL code that needs to see what a directory tree holds, which directories exist even when they are empty, and to work in a throwaway directory, does so through Hosting alone, with one meaning on every supported host and no cleanup left to the caller.

## Starting processes cheaply and preparing a fixture once

- **hosting/I17.** KAAL code and its tests that start `npm`, `git` or `node`, and that need a disposable fixture for each Case, do so through Hosting alone: a process start that does not pay for a command shell where the host would add one, an environment that cannot touch the user's own configuration, and a fixture built once and copied, independently, for each Case. The saving is stated by what can be counted (starts, installs, builds), and a start that cannot be made cheaply is refused, never degraded in silence.

## Acting as a GitHub App

- **hosting/I22.** A KAAL capability that acts on GitHub as an App (the Dispatcher, the Inspector, the Approver) says in KAAL's own words what its App needs, and uses Hosting alone for the App's manifest, its token, its reads and its logo check. It never handles a key, never writes GitHub's permission words, never decides what a token may do by itself, and never sends a token anywhere but where it was minted. Which App may do what stays the owner's rule; what is true about an App's identity and grant is established by Hosting from the owner's record and from GitHub, never from the caller.

## Reading a revision's files

- **hosting/I18.** KAAL code, an agent or a person that needs the files of a Git revision, such as the base a judge reads from, reads them through Hosting alone, from the library or from a command of the Skill, with one meaning on every supported host: the committed bytes, never the working tree, with "there is no such revision" kept apart from "this could not be read", and without checking out, fetching, writing or running anything of the revision. Only reading a revision is Hosting's here: GitHub (pull requests, checks, rulesets) and what a revision's files mean are not.

## Reading the open pull requests of a repository

- **hosting/I19.** KAAL code, an agent or a person that needs the open pull requests of a repository with their reviews, review threads and checks reads them through Hosting alone, from the library or from a command of the Skill, with one answer shape in every environment and no knowledge of which route or binary reached GitHub. A fact that could not be read is said to be unknown, never guessed; a failure in transit is a failure, never a fact that GitHub does not give.

## Scanning a checkout

- **hosting/I20.** KAAL code that must scan a normal checkout, with its dependency links and its version-control folder, lists it through Hosting alone, saying which names and which directory links to leave out, with the same result on every supported host and no `node:fs` of its own.

## Pull request templates and bodies

- **hosting/I21.** The templates and bodies of KAAL's pull requests are rendered by Hosting from the types the owning capabilities declare, and a pull request an agent raises through Hosting follows what those owners declared for its type: its branches, title, write areas, merge method and auto-merge. The capabilities write the content and the rules and none of the GitHub; a caller never chooses the authority a raise is judged by.

## Visible text in a declared type

- **hosting/I23.** A pull request type that must show its reader one fixed line, and not hide it in a comment, declares that line as visible text, and Hosting renders it the same in the template and in every body raised for the type. The line belongs to the owner's declaration; a caller never supplies it.

## Verifying the generated templates

- **hosting/I26.** KAAL code, an agent or a person that keeps pull request templates in a repository can ask Hosting whether each committed template is exactly what its declaration renders, and gets the answer from Hosting alone, from facts it is given: a verdict, with every difference and every template or type left without its pair named. The declaration stays the one source. Hosting judges only the output of its own generator; the pull requests raised, their bodies and any policy of the callers are the callers' to judge.

## Reading runs and keeping one report

- **hosting/I27.** KAAL code, an agent or a person that reports on what a workflow did over time can ask Hosting for the runs of a workflow since a time, for the log of named jobs of a run, and to keep one issue up to date with a report, and gets each from Hosting alone, through the `gh` it already holds. What could not be read is `UNKNOWN` with the cause, never an empty list, a zero or a clean night. Which runs count, what a log means, the schedule and the text of the report are the caller's to judge; Hosting supplies the facts and the write.
