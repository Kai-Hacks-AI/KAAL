import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { commandPath, digest, type Outcome } from './content.ts';
import { readReceipt, run } from './ship.ts';

// bind produces evidence before a version is published, and decides nothing about who may create the tag or whether it can
// be moved. It keeps two facts apart: the source identity (what the release tag stands for) and the tarball integrity (the
// bytes that will be published). It reads the repository and the tarball, never repacks, tags or changes anything.
const git = (repository: string, ...args: string[]) => spawnSync('git', ['-C', repository, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });

export const bind = (receiptPath: string, args: string[]) => run(() => check(receiptPath, args));

async function check(receiptPath: string, args: string[]): Promise<Outcome> {
  if (args.length !== 2 || args[0] !== '--repository') throw new Error('Bind requires --repository <dir>');
  const receipt = readReceipt(receiptPath);
  if (!receipt.identity || typeof receipt.identity.digest !== 'string' || typeof receipt.identity.version !== 'string') {
    throw new Error('The Pack receipt has no package identity');
  }
  const tag = `${receipt.name}@${receipt.version}`;
  const discrepancies: string[] = [];
  const unavailable: string[] = [];

  // Tarball integrity: the bytes the receipt names are the bytes Pack verified.
  if (!existsSync(receipt.tarball)) {
    unavailable.push('the tarball named by the receipt cannot be read');
  } else if (await digest(readFileSync(receipt.tarball)) !== receipt.tarballIntegrity) {
    discrepancies.push('integrity: the tarball differs from the Pack receipt, modified or substituted after Pack');
  }

  // Source identity: the release tag exists and the content at its commit has the identity of the receipt.
  const repository = resolve(args[1]);
  const inside = existsSync(repository) ? git(repository, 'rev-parse', '--is-inside-work-tree') : { status: 1, stdout: '' };
  if (inside.status !== 0 || inside.stdout.trim() !== 'true') {
    unavailable.push('the repository cannot be read');
  } else if (git(repository, 'rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`).status !== 0) {
    discrepancies.push(`tag: the repository has no tag ${tag}`);
  } else {
    const verdict = await identityAt(repository, `refs/tags/${tag}`, receipt.identity, tag);
    if (verdict.discrepancy) discrepancies.push(verdict.discrepancy);
    if (verdict.unselectable) discrepancies.push(verdict.unselectable);
    if (verdict.unavailable) unavailable.push(verdict.unavailable);
  }

  if (discrepancies.length) return { outcome: 'FAIL', detail: { report: `unconfirmed\n${discrepancies.join('\n')}`, discrepancies } };
  if (unavailable.length) return { outcome: 'UNKNOWN', detail: { report: `UNKNOWN: ${unavailable.join('; ')}` } };
  return { outcome: 'PASS', detail: { report: `confirmed ${tag}: the release tag stands for the picked source and the tarball is the one Pack verified (${receipt.tarballIntegrity})` } };
}

// Exports the package folder as a revision has it and lets Pick select it again: the identity is Pick's, never derived here.
// Shared by bind (the tag) and the release-tag gate (the source commit, CHG39). The export runs from the top of the work tree:
// git archive run inside a subfolder limits itself to that subfolder again, so a package at packages/<name> exported nothing.
// Content Pick cannot select is `unselectable`: bind counts it a discrepancy, the gate counts it missing evidence (CHG39 D4).
export async function identityAt(repository: string, revision: string, identity: { version: string; digest: string }, label = revision): Promise<{ discrepancy?: string; unavailable?: string; unselectable?: string }> {
  // Where the package sits in its work tree. A git that cannot be started or read leaves the content unavailable, never an ERROR.
  const shown = git(repository, 'rev-parse', '--show-prefix', '--show-toplevel');
  if (shown.error || shown.status !== 0) return { unavailable: `the content at ${label} cannot be exported: git cannot read the repository${shown.error ? ` (${shown.error.message})` : ''}` };
  const [prefix, top] = shown.stdout.split('\n').map(line => line.trim());
  const work = mkdtempSync(join(tmpdir(), 'kaal-bind-'));
  try {
    const archive = join(work, 'source.tar');
    const exported = git(top || repository, 'archive', '--format=tar', '-o', archive, prefix ? `${revision}:${prefix}` : revision);
    const folder = join(work, 'source');
    mkdirSync(folder);
    if (exported.status !== 0 || spawnSync('tar', ['-xf', archive, '-C', folder]).status !== 0) {
      return { unavailable: 'the content at the tag cannot be exported from the repository' };
    }
    const cli = commandPath();
    const picked = spawnSync(process.execPath, [cli, 'pick', folder], { encoding: 'utf8', maxBuffer: 1 << 28 });
    let selection;
    try {
      selection = JSON.parse(picked.stdout).detail?.report;
    } catch {
      return { unselectable: `identity: Pick cannot select the content at ${label}` };
    }
    if (selection?.handoff) rmSync(dirname(selection.handoff), { recursive: true, force: true });
    if (!selection?.identity) return { unselectable: `identity: Pick cannot select the content at ${label}` };
    if (selection.identity.version !== identity.version || selection.identity.digest !== identity.digest) {
      return { discrepancy: `identity: the content at ${label} has another identity than the Pack receipt` };
    }
    return {};
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
