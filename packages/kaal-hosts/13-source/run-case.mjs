import { spawnSync } from 'node:child_process';

export function runCase(file) {
  const node = process.version;
  if (Number(process.versions.node.split('.')[0]) < 24) {
    throw new Error(`HOSTS requires Node 24 or later; observed ${node}`);
  }
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', file], {
    env,
    encoding: 'utf8',
    timeout: 60_000,
  });
  if (result.error) throw result.error;
  return {
    node,
    exitCode: result.status,
    signal: result.signal,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}
