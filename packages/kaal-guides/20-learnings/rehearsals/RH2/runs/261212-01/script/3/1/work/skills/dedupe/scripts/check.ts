#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const USAGE = `Usage: node skills/dedupe/scripts/check.ts [options] <csv-file...>

Check one or more CSV files for repeated IDs in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated IDs found (or --help)
  1  One or more repeated IDs found (each repeated ID is printed to stdout)
  2  A file could not be read or no files were provided
`;

/**
 * Extracts the first CSV column from a single line, supporting quoted fields.
 */
export function parseFirstColumn(line: string): string {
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

  const commaIndex = line.indexOf(',');
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

/**
 * Returns the unique repeated IDs found in the first column of a CSV string,
 * skipping the first line (header) and ignoring empty lines.
 */
export function findDuplicateIds(csvContent: string): string[] {
  const normalized = csvContent.startsWith('\uFEFF')
    ? csvContent.slice(1)
    : csvContent;
  const lines = normalized.split(/\r?\n/);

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

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(args: string[]): RunResult {
  if (args.includes('--help') || args.includes('-h')) {
    return { exitCode: 0, stdout: USAGE, stderr: '' };
  }

  if (args.length === 0) {
    return {
      exitCode: 2,
      stdout: '',
      stderr: `Error: at least one CSV file is required.\n\n${USAGE}`,
    };
  }

  const contents: string[] = [];
  for (const filePath of args) {
    try {
      contents.push(readFileSync(filePath, 'utf8'));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        stdout: '',
        stderr: `Error: cannot read "${filePath}": ${message}\n`,
      };
    }
  }

  const allDuplicates = new Set<string>();
  for (const content of contents) {
    for (const id of findDuplicateIds(content)) {
      allDuplicates.add(id);
    }
  }

  if (allDuplicates.size > 0) {
    return {
      exitCode: 1,
      stdout: `${[...allDuplicates].join('\n')}\n`,
      stderr: '',
    };
  }

  return { exitCode: 0, stdout: '', stderr: '' };
}

const isMain =
  typeof process.argv[1] === 'string' &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const result = run(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exit(result.exitCode);
}
