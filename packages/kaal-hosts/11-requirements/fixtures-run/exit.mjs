// Fixture command: writes its arguments to stdout and standard error, then exits with the given code.
const [code = '0', ...rest] = process.argv.slice(2);
process.stdout.write(`out:${rest.join(' ')}\n`);
process.stderr.write(`err:${rest.join(' ')}\n`);
process.exit(Number(code));
