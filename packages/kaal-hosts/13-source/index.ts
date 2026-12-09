// The public library of kaal-hosts. HOSTS is a library: it has no command layer and depends on no other KAAL package.
export type { Diagnostic, Done, Outcome } from './result.ts';
export { checkGitHubApp, appIdentity } from './declarations.ts';
export { createReleaseTag, Unreachable } from './github-app.ts';
export type { CreateTagInput } from './github-app.ts';
export { verifySelf } from './self.ts';
export type { Abstraction, SelfDetail } from './self.ts';
export { hostFacts, observeHost } from './host.ts';
export type { Fact, Part, State } from './host.ts';
export { runCommand, parse, InvalidInvocation } from './run-command.ts';
export type { Report, Stage } from './run-command.ts';
export { HostsError, appendLineOnce, ensureDirectory, packageResource, pathKind, placeTree, readText, realPath, relativeLink, resolveWorkspacePath, sameTree, withLock } from './files.ts';
export type { PathKind } from './files.ts';
export { fetchTarball, npmPack, stagePublish, viewPackage } from './npmjs.ts';
export type { Npm, PackageView, VersionView } from './npmjs.ts';
export { installedPackagePath } from './installed-package.ts';
