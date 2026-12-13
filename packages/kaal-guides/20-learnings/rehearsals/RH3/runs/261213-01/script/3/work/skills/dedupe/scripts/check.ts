#!/usr/bin/env node
const { readFileSync } = require('node:fs');

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv>...

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout)
  2  A file could not be read or no files were provided
`;

function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = '';
    for (let i = 1; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (line[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          break;
        }
      } else {
        value += ch;
      }
    }
    return value;
  }

  const comma = line.indexOf(',');
  return comma === -1 ? line : line.slice(0, comma);
}

function findDuplicateIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      continue;
    }
    const id = parseFirstColumn(line);
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }

  return [...duplicates];
}

function run(argv: string[]): number {
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(USAGE);
    return 0;
  }

  const files = argv.filter((arg) => arg !== '--');
  if (files.length === 0) {
    process.stderr.write(`Error: no CSV files provided.\n\n${USAGE}`);
    return 2;
  }

  const multipleFiles = files.length > 1;
  let hasDuplicates = false;
  let hasReadError = false;

  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, 'utf8');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      process.stderr.write(`Error reading ${file}: ${message}\n`);
      hasReadError = true;
      continue;
    }

    const duplicates = findDuplicateIds(content);
    if (duplicates.length > 0) {
      hasDuplicates = true;
      for (const id of duplicates) {
        process.stdout.write(multipleFiles ? `${file}: ${id}\n` : `${id}\n`);
      }
    }
  }

  if (hasReadError) {
    return 2;
  }
  return hasDuplicates ? 1 : 0;
}

module.exports = { parseFirstColumn, findDuplicateIds, run };

if (require.main === module) {
  process.exitCode = run(process.argv.slice(2));
}
