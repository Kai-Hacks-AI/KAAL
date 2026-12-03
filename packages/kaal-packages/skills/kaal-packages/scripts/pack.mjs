import { spawnSync } from 'node:child_process';
import { linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { contentDigest, copyFile, digest, npmPack, pathIn } from './content.mjs';

function assertSelection(selection) {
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

function readTar(args, maxBuffer) {
  const result = spawnSync('tar', args, { maxBuffer });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.toString().trim() || 'Cannot inspect the tarball');
  return result.stdout;
}

async function verifyTarball(tarball, files) {
  const actual = readTar(['-tzf', tarball]).toString().replace(/\n$/, '').split('\n').sort();
  const expected = files.map(file => `package/${file.path}`);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error('Tarball contents differ from the selected package paths');
  }
  for (const file of files) {
    const bytes = readTar(['-xOf', tarball, '--', `package/${file.path}`], file.size + 1);
    if (bytes.length !== file.size || await digest(bytes) !== file.integrity) {
      throw new Error(`Tarball changed selected content: ${file.path}`);
    }
  }
}

export async function pack(handoff) {
  const receipt = resolve(handoff);
  const directory = dirname(receipt);
  const selection = JSON.parse(readFileSync(receipt, 'utf8'));
  assertSelection(selection);
  if (await contentDigest(selection.files) !== selection.contentIntegrity) {
    throw new Error('Pick handoff content digest does not match the inventory');
  }

  const temporary = mkdtempSync(join(directory, 'pack-'));
  try {
    const source = join(temporary, 'source');
    const output = join(temporary, 'output');
    mkdirSync(output);
    for (const file of selection.files) {
      const actual = await copyFile(join(directory, 'content'), source, file.path);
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
      contentIntegrity: selection.contentIntegrity,
      tarball,
      tarballIntegrity,
      files: selection.files,
    };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
