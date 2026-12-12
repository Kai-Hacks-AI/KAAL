// Checks CSV files for repeated ids in their first column (the first line is a header).
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (args.length === 0 || args.includes('--help')) {
  console.log('usage: node check.ts <file.csv>...\nChecks each CSV for ids (first column, first line is a header) that appear more than once.\nExit 0: no id repeats. Exit 1: an id repeats (each repeated id is printed). Exit 2: a file cannot be read.');
  process.exit(args.includes('--help') ? 0 : 2);
}
let repeated = false;
for (const file of args) {
  let text;
  try { text = readFileSync(file, 'utf8'); } catch (error) { console.error(`cannot read ${file}: ${error.message}`); process.exit(2); }
  const seen = new Set();
  const reported = new Set();
  for (const line of text.split(/\r?\n/).slice(1)) {
    if (line.trim() === '') continue;
    const id = line.split(',')[0].trim();
    if (seen.has(id) && !reported.has(id)) { console.log(`${file}: repeated id ${id}`); reported.add(id); repeated = true; }
    seen.add(id);
  }
}
process.exit(repeated ? 1 : 0);
