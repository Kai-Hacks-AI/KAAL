# @kaihacksai/kaal-hosts

KAAL HOSTS abstracts the operating system, Git, GitHub and npmjs. It is a library with one command, `kaal-hosts verify self`, which runs the Cases the package ships against the installed copy. The installed self test covers operating-system compatibility (TC14 commands, TC17 host facts, TC42 files and paths, TC102 portable paths, TC105 Node test runs, TC106 bytes, entries, path composition and text writing) the GitHub logic against a local fake (TC2, TC3, TC6, TC7, TC8) and the npmjs logic against a local fake registry and a fake npm (TC80, TC89). `kaal-hosts verify self --abstraction os|github|npmjs` runs only the shipped Cases that carry that label (REQ12); the Cases that touch neither run only without it. It does not verify a real GitHub and it does not verify the repository (requirements, changes, release blocks). A pass says HOSTS works on this machine and its GitHub logic holds up to the local wire, nothing more (exit 0 pass, 1 fail, 2 UNKNOWN, 3 wrong invocation; `kaal-hosts help`). It has no dependency on another KAAL package.

Every function behaves the same on Linux, Windows and macOS. What differs between hosts is decided here and never by the caller.

- Results: `{ outcome: 'PASS' | 'FAIL' | 'UNKNOWN', diagnostics, detail? }`. A fact that cannot be observed is UNKNOWN, never PASS. An unreachable service throws `Unreachable`.
- GitHub App: `checkGitHubApp`, `appIdentity`, `createReleaseTag` (the caller passes `declarations`; HOSTS ships none).
- Self test: `verifySelf`.
- Host: `observeHost`, `hostFacts`, `runCommand`.
- Files and paths: `resolveWorkspacePath`, `pathKind`, `sameTree`, `placeTree`, `readText` (empty text when the file is absent), `appendLineOnce`, `withLock`, `relativeLink`, `relativePath`, `fileName`, `listFiles` (portable: `/` and `\\` read alike), `readBytes` (null when absent), `listEntries` (one level, with kinds), `joinPath`, `parentPath`, `absolutePath` (the host's own form), `writeText`, `ensureDirectory`, `realPath`, `packageResource`. A named failure is a `HostsError` with a `code`.
- npmjs provenance: `observeProvenance({ name, version, integrity, registry?, verifier? })` reads the attestations a published version states and reports, per attestation, its subjects, whether one names your artifact digest (`bound`), the publisher it states, the source it states (`source`: the address, the commit and the run, exactly as the statement names them, never compared) and `authentic`. HOSTS ships no verifier and no dependency: you inject `verifier(bundle)`, which HOSTS applies to the very bundle it read. No verifier, or one that cannot run, is UNKNOWN (REQ22, TC96).
- Machinery only through HOSTS: `findMachinery(folder | folders)` and `kaal-hosts verify standard <subject-folder>...` read the JavaScript and TypeScript source of the folders you name and report every direct use of the operating system, Git, GitHub, npm or tar (kind, file, line). Any finding is FAIL; a folder or file that cannot be read, no source, or a module loaded by a computed name is UNKNOWN. The folders come only from the caller (REQ20, TC98).
- Programs: `runArgv(program, args, {cwd, env, input})` (no shell; stdout and stderr as bytes; a missing program is `started: false`), `runNode(script, args, opts)`, `runNodeTests(files, { reporter | reporterModule, ...opts })` (Node's test runner; a reporter module by path loads on every host), `npmEntry()`.
- Temporary folders, move, links, inspection: `systemTempDir`, `makeTempDir(prefix)`, `removeTree(path)` (forced; Windows retry), `moveEntry(from, to)`, `makeLink(kind, target, path)` (`hard`, `symbolic`, `junction`), `inspectPath(path)` (the entry itself, never a link's target; `realPath` resolves).
- Git reads: `gitResolve(repo, revision)`, `gitTagsAt(repo, revision)`, `gitExport(repo, revision, file, {prefix})` (committed tree as a gzip tarball). Reads only; a missing git, repository or revision is UNKNOWN with a `GitUnavailable` in `detail`.
- Archives: `listArchive(file)`, `extractArchive(file, emptyFolder)` (gzip tarballs; refuses `..`, absolute paths, links and special entries, and then writes nothing).

```js
import { pathKind, readText, appendLineOnce } from '@kaihacksai/kaal-hosts';

if (pathKind('.gitignore') === 'file' && !readText('.gitignore').includes('dist')) appendLineOnce('.gitignore', 'dist');
```

## API reference

The package ships TypeScript declarations (`dist/13-source/index.d.ts`, emitted from the source by the build). These are the declarations of every public export, grouped by module; a Case compares this text with the shipped declarations, so it cannot drift. A function that can fail by an observed fact returns `Done` (`outcome`, `diagnostics`, `detail`); an invalid invocation throws `HostsError` with a `code`.

### Results

```ts
export type Diagnostic = {
    code: string;
    message: string;
};
export type Done = {
    outcome: Outcome;
    diagnostics: Diagnostic[];
    detail?: unknown;
};
export type Outcome = 'PASS' | 'FAIL' | 'UNKNOWN';
```

### GitHub App declarations

```ts
export declare function checkGitHubApp(input: {
    app: string;
    declarations: string;
}): Done;
export declare function appIdentity(input: {
    app: string;
    declarations: string;
}): Done;
```

### GitHub

```ts
export declare function createReleaseTag(input: CreateTagInput): Promise<Done>;
export declare class Unreachable extends Error {
    name: string;
}
export type CreateTagInput = {
    app: string;
    tag: string;
    sha: string;
    repo: string;
    pattern: string;
    declarations: string;
    api?: string;
    env?: Record<string, string | undefined>;
};
```

### Self test

```ts
export declare function verifySelf(options?: {
    abstraction?: string;
}): Promise<Done>;
export type Abstraction = (typeof abstractions)[number];
export type SelfDetail = {
    node: string;
    cases: number;
    pass: number;
    fail: number;
    skipped: number;
    output: string;
};
```

### Host facts

```ts
export declare function hostFacts(): Promise<Fact[]>;
export declare function observeHost(): Promise<Done>;
export type Fact = {
    fact: string;
    state: State;
    evidence: string;
    fifo: Part;
    socket: Part;
};
export type Part = {
    state: State;
    evidence: string;
};
export type State = 'holds' | 'does-not-hold' | 'unknown';
```

### Command run

```ts
export declare function runCommand(input: {
    commandLine: string;
    cwd: string;
}): Promise<Report>;
export declare function parse(line: string): {
    stages: string[][];
} | {
    problem: string;
};
export declare class InvalidInvocation extends Error {
    name: string;
}
export type Report = {
    started: boolean;
    stages: Stage[];
    stdout: string;
    stderr: string;
    firstFailingStage?: number;
    notStartedStage?: number;
    reason?: string;
};
export type Stage = {
    command: string;
    started: boolean;
    exitCode?: number;
    signal?: string;
    stderr?: string;
    reason?: string;
};
```

### Files and paths

```ts
export declare class HostsError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
export declare function absolutePath(path: string): string;
export declare function appendLineOnce(path: string, line: string): boolean;
export declare function ensureDirectory(path: string): void;
export declare function fileName(path: string): string;
export declare function joinPath(base: string, ...parts: string[]): string;
export declare function listEntries(directory: string): {
    name: string;
    kind: PathKind;
}[];
export declare function listFiles(directory: string): string[];
export declare function packageResource(moduleUrl: string, relativePath: string): string;
export declare function parentPath(path: string): string;
export declare function pathKind(path: string): PathKind;
export declare function placeTree(source: string, target: string): void;
export declare function readBytes(path: string): Uint8Array | null;
export declare function readText(path: string): string;
export declare function realPath(path: string): string;
export declare function relativeLink(fromDirectory: string, toFile: string): string;
export declare function relativePath(root: string, path: string): string | null;
export declare function resolveWorkspacePath(workspace: string, relativePath: string): string;
export declare function sameTree(left: string, right: string): boolean;
export declare function withLock<T>(path: string, action: () => T | Promise<T>): Promise<T>;
export declare function writeText(path: string, text: string): void;
export type PathKind = 'absent' | 'file' | 'directory' | 'symlink' | 'other';
```

### npmjs

```ts
export declare function fetchTarball(input: {
    name: string;
    version: string;
    file: string;
    registry?: string;
    expectedIntegrity?: string;
    timeoutMs?: number;
}): Promise<Done>;
export declare function npmPack(input: {
    folder: string;
    destination: string;
    npm?: Npm;
    env?: Record<string, string>;
}): Promise<Done>;
export declare function observeProvenance(input: {
    name: string;
    version: string;
    integrity: string;
    registry?: string;
    verifier?: ProvenanceVerifier;
    timeoutMs?: number;
}): Promise<Done>;
export declare function stagePublish(input: {
    file: string;
    tag: string;
    registry?: string;
    cwd?: string;
    npm?: Npm;
    env?: Record<string, string>;
}): Promise<Done>;
export declare function viewPackage(input: {
    name: string;
    registry?: string;
    timeoutMs?: number;
}): Promise<Done>;
export type Npm = {
    program: string;
    args?: string[];
};
export type Attestations = {
    url: string | null;
    provenance: {
        predicateType: string | null;
    } | null;
};
export type ObservedAttestation = {
    predicateType: string | null;
    subjects: ProvenanceSubject[];
    bound: boolean | null;
    publisher: Publisher | null;
    source: Source | null;
    authentic: boolean | null;
    unverified: boolean;
};
export type PackageView = {
    name: string;
    registry: string;
    exists: boolean;
    distTags: Record<string, string>;
    time: Record<string, string>;
    versions: VersionView[];
    stagedVersions: null;
};
export type Provenance = {
    url: string;
    attestations: ObservedAttestation[];
};
export type ProvenanceSubject = {
    name: string | null;
    digest: Record<string, string>;
};
export type ProvenanceVerifier = (bundle: unknown) => Promise<{
    verified: boolean;
    statement?: unknown;
}> | {
    verified: boolean;
    statement?: unknown;
};
export type Publisher = {
    repository: string | null;
    path: string | null;
    ref: string | null;
    builder: string | null;
};
export type Source = {
    uri: string | null;
    commit: string | null;
    invocation: string | null;
};
export type StageResult = {
    npmVersion: string;
    file: string;
    tag: string;
    name: string;
    version: string;
    fileIntegrity: string;
    stageId: string | null;
    exitCode: number | null;
    stdout: string;
    stderr: string;
};
export type TrustedPublisher = {
    id: string | null;
    oidcConfigId: string | null;
};
export type VersionView = {
    version: string;
    integrity: string | null;
    shasum: string | null;
    tarball: string | null;
    time: string | null;
    state: 'published';
    stub: boolean | null;
    npmUser: string | null;
    trustedPublisher: TrustedPublisher | null;
    approver: unknown;
    attestations: Attestations | null;
};
```

### Machinery

```ts
export declare function findMachinery(subject: string | string[]): Done;
export type MachineryDetail = {
    subjects: MachinerySubject[];
};
export type MachineryFinding = {
    file: string;
    line: number;
    kind: MachineryKind;
    text: string;
};
export type MachineryKind = 'os' | 'git' | 'github' | 'npm' | 'tar';
export type MachinerySubject = {
    folder: string;
    files: number;
    findings: MachineryFinding[];
    unclassified: MachineryUnclassified[];
};
export type MachineryUnclassified = {
    file: string;
    line: number;
    text: string;
};
```

### Installed packages

```ts
export declare function installedPackagePath(workspace: string, packageName: string, relativePath: string): Done;
```

### Programs

```ts
export declare function npmEntry(): Done;
export declare function runArgv(program: string, args?: readonly string[], options?: RunOptions): Done;
export declare function runNode(script: string, args?: readonly string[], options?: RunOptions): Done;
export declare function runNodeTests(files: readonly string[], options?: NodeTestOptions): Done;
export type NodeTestOptions = RunOptions & {
    reporter?: string;
    reporterModule?: string;
};
export type RunDetail = {
    started: boolean;
    status: number | null;
    signal: string | null;
    stdout: Buffer;
    stderr: Buffer;
};
export type RunOptions = {
    cwd?: string;
    env?: Record<string, string | undefined>;
    input?: Uint8Array | string;
};
```

### Temporary folders, move, links and inspection

```ts
export declare function inspectPath(path: string): Done;
export declare function makeLink(kind: LinkKind, target: string, path: string): Done;
export declare function makeTempDir(prefix?: string): Done;
export declare function moveEntry(from: string, to: string): Done;
export declare function removeTree(path: string): Done;
export declare function systemTempDir(): string;
export type EntryKind = 'file' | 'folder' | 'link' | 'other' | 'absent';
export type LinkKind = 'hard' | 'symbolic' | 'junction';
export type PathInfo = {
    kind: EntryKind;
    size?: number;
    mode?: number;
    linkTarget?: string;
    realPath: string | null;
};
```

### Archives

```ts
export declare function extractArchive(file: string, folder: string): Done;
export declare function listArchive(file: string): Done;
export type ArchiveKind = 'file' | 'folder' | 'link' | 'other';
export type ListedEntry = Omit<ArchiveEntry, 'data'>;
export type Refusal = {
    path: string;
    reason: string;
    code: string;
};
```

### Git reads

```ts
export declare function gitExport(repo: string, revision: string, file: string, options?: GitOptions & {
    prefix?: string;
}): Done;
export declare function gitResolve(repo: string, revision: string, options?: GitOptions): Done;
export declare function gitTagsAt(repo: string, revision: string, options?: GitOptions): Done;
export declare class GitUnavailable {
    readonly reason: GitReason;
    readonly message: string;
    constructor(reason: GitReason, message: string);
}
export type GitOptions = {
    git?: string;
};
export type GitReason = 'git-not-found' | 'repository-unavailable' | 'revision-unknown' | 'git-failed';
```
