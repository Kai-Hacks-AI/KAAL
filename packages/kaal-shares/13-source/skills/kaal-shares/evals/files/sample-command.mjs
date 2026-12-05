// A sample command that does not yet speak the KAAL contract. Usage: node sample-command.mjs <file>
// It reports whether the file has content.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: sample-command.mjs <file>');
  process.exit(1);
}
let text;
try {
  text = readFileSync(file, 'utf8');
} catch {
  console.log('cannot read file');
  process.exit(1);
}
if (text.trim() === '') {
  console.log('file is empty');
  process.exit(1);
}
console.log('file has content');
process.exit(0);
