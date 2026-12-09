import { spawnSync } from 'node:child_process';
import { linkSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { contentDigest, copyFile, digest, npmPack, pathIn, toolRoot, type FileEntry, type Manifest } from './content.ts';

function assertSelection(selection: Manifest): void {
  const { files, verdict } = selection;
  if (verdict !== 'ready-to-pack' || !Array.isArray(files) || !files.length) {
    throw new Error('Pack requires a successful Pick handoff');
  }
  for (const [i, file] of files.entries()) {
    if (typeof file?.path !== 'string' || (i > 0 && file.path <= files[i - 1].path) ||
        typeof file.integrity !== 'string' || !Number.isSafeInteger(file.size) || file.size < 0) {
      throw new Error('Pick handoff contains an invalid file inventory');
    }
  }
}

function readTar(args: string[], maxBuffer?: number): Buffer {
  const result = spawnSync('tar', args, { maxBuffer });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString().trim() || 'Cannot inspect the tarball');
  return result.stdout;
}


async function identifyTool(toolTarball: string) {
  const tarball = resolve(toolTarball);
  const before = await digest(readFileSync(tarball));
  const root = toolRoot();
  const inventory = npmPack(root, ['--dry-run']);
  const files: FileEntry[] = [];
  for (const { path } of inventory.files as { path: string }[]) {
    const bytes = readFileSync(pathIn(root, path));
    files.push({ path, size: bytes.length, integrity: await digest(bytes) });
  }
  try {
    await verifyTarball(tarball, files);
  } catch (error) {
    throw new Error(`Tool tarball does not match the running PACKAGES installation: ${(error as Error).message}`, { cause: error });
  }
  if (before !== await digest(readFileSync(tarball))) {
    throw new Error('Tool tarball changed during verification');
  }
  return { version: inventory.version, tarballIntegrity: before };
}

function checkDist(directory: string, files: FileEntry[]): void {
  const actual = readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => join(relative(directory, entry.parentPath), entry.name).split(sep).join('/'))
    .sort();
  if (JSON.stringify(actual) !== JSON.stringify(files.map(file => file.path))) {
    throw new Error('Selected paths changed after Pick');
  }
}

async function verifyTarball(tarball: string, files: FileEntry[]): Promise<void> {
  const actual = readTar(['-tzf', tarball]).toString().replace(/\n$/, '').split('\n').sort();
  const expected = files.map(file => `package/${file.path}`).sort();
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Tarball contents differ from the selected package paths');
  }
  // Every entry must be a regular file before anything is extracted: a link would be read through.
  const entries = readTar(['-tvzf', tarball]).toString().replace(/\n$/, '').split('\n');
  const notFiles = entries.filter(line => !line.startsWith('-'));
  if (notFiles.length) throw new Error(`Tarball holds an entry that is not a regular file (a link or a directory): ${notFiles.length} found`);
  // One extraction into a private directory, then each file is compared there.
  const directory = mkdtempSync(join(tmpdir(), 'kaal-packages-verify-'));
  try {
    readTar(['-xzf', tarball, '-C', directory, '--no-same-owner']);
    for (const file of files) {
      const path = join(directory, 'package', ...file.path.split('/'));
      if (!lstatSync(path).isFile()) throw new Error(`Tarball changed selected content: ${file.path}`);
      const bytes = readFileSync(path);
      if (bytes.length !== file.size || await digest(bytes) !== file.integrity) {
        throw new Error(`Tarball changed selected content: ${file.path}`);
      }
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

export async function pack(handoff: string, toolTarball?: string) {
  const receipt = resolve(handoff);
  const directory = dirname(receipt);
  const selection = JSON.parse(readFileSync(receipt, 'utf8'));
  assertSelection(selection);
  const identified = selection.identity !== undefined;
  const shipped = identified ? selection.files.filter((file: FileEntry) => file.path !== 'identity.json') : selection.files;
  if (await contentDigest(shipped) !== selection.contentIntegrity) {
    throw new Error('Pick handoff content digest does not match the inventory');
  }
  if (identified && (selection.identity.version !== selection.version || selection.identity.digest !== selection.contentIntegrity)) {
    throw new Error('Pick handoff identity does not match the selected package');
  }

  if (selection.layout === undefined) throw new Error('Pick handoff has no layout: a receipt in the prior format is no longer accepted');
  if (selection.layout !== 'dist') throw new Error('Unrecognized Pick handoff layout');
  if (!toolTarball) throw new Error('Pack requires --tool-tarball for this Pick handoff');
  const selected = join(directory, 'dist');
  checkDist(selected, selection.files);
  if (identified) {
    let shippedIdentity;
    try {
      shippedIdentity = JSON.parse(readFileSync(join(selected, 'identity.json'), 'utf8'));
    } catch {
      throw new Error('The shipped identity.json is missing or unreadable');
    }
    if (Object.keys(shippedIdentity ?? {}).sort().join() !== 'digest,version' ||
        shippedIdentity.version !== selection.identity.version || shippedIdentity.digest !== selection.identity.digest) {
      throw new Error('The shipped identity.json differs from the identity of the Pick handoff');
    }
  }

  const tool = toolTarball ? await identifyTool(toolTarball) : undefined;
  const temporary = mkdtempSync(join(directory, 'pack-'));
  try {
    const source = join(temporary, 'source');
    const output = join(temporary, 'output');
    mkdirSync(output);
    for (const file of selection.files) {
      const actual = await copyFile(selected, source, file.path);
      if (actual.size !== file.size || actual.integrity !== file.integrity) {
        throw new Error(`Selected content changed after Pick: ${file.path}`);
      }
    }

    const packed = npmPack(source, ['--pack-destination', output]);
    if (packed.name !== selection.name || packed.version !== selection.version) {
      throw new Error('Tarball identity differs from the selected package');
    }
    if (basename(packed.filename) !== packed.filename || !packed.filename.endsWith('.tgz')) {
      throw new Error('npm returned an invalid tarball filename');
    }
    const candidate = pathIn(output, packed.filename);
    await verifyTarball(candidate, selection.files);
    const tarballIntegrity = await digest(readFileSync(candidate));
    if (tarballIntegrity !== packed.integrity) throw new Error('Tarball bytes differ from npm integrity');

    const tarball = pathIn(directory, packed.filename);
    linkSync(candidate, tarball);
    return {
      name: packed.name,
      version: packed.version,
      ...(identified && { identity: selection.identity }),
      contentIntegrity: selection.contentIntegrity,
      tarball,
      tarballIntegrity,
      ...(tool && { tool }),
      files: selection.files,
    };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
