#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const USAGE = `Usage: node check.ts [--help] <csv-file>...

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (each repeated id is printed to stdout)
  2  A file could not be read or no input files were provided
`;

/**
 * Extracts the first column value from a single CSV line,
 * supporting both unquoted and RFC 4180 double-quoted fields.
 */
export function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = "";
    let i = 1;
    while (i < line.length) {
      if (line[i] === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          value += '"';
          i += 2;
          continue;
        }
        break;
      }
      value += line[i];
      i += 1;
    }
    return value;
  }

  const commaIndex = line.indexOf(",");
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

/**
 * Finds repeated ids in the first column of a CSV string.
 * The first line is treated as a header. Empty lines are ignored.
 * Returns each repeated id once, in order of first repetition.
 */
export function findDuplicateIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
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

export interface CheckResult {
  exitCode: 0 | 1 | 2;
  duplicates: string[];
  errors: string[];
}

export function checkFiles(filePaths: string[]): CheckResult {
  const duplicates = new Set<string>();
  const errors: string[] = [];

  for (const filePath of filePaths) {
    let content: string;
    try {
      content = readFileSync(filePath, "utf8");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(`Cannot read ${filePath}: ${message}`);
      continue;
    }

    for (const id of findDuplicateIds(content)) {
      duplicates.add(id);
    }
  }

  if (errors.length > 0) {
    return { exitCode: 2, duplicates: [...duplicates], errors };
  }
  if (duplicates.size > 0) {
    return { exitCode: 1, duplicates: [...duplicates], errors };
  }
  return { exitCode: 0, duplicates: [], errors: [] };
}

function main(argv: string[]): number {
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(USAGE);
    return 0;
  }

  if (argv.length === 0) {
    process.stderr.write("Error: at least one CSV file argument is required.\n\n");
    process.stderr.write(USAGE);
    return 2;
  }

  const result = checkFiles(argv);

  for (const error of result.errors) {
    process.stderr.write(`${error}\n`);
  }

  if (result.exitCode === 1) {
    for (const id of result.duplicates) {
      process.stdout.write(`${id}\n`);
    }
  }

  return result.exitCode;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  process.exitCode = main(process.argv.slice(2));
}
