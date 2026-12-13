#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node check.ts [--help] <file.csv> [file.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout, one per line)
  2  Invalid usage or a file could not be read
`;

export function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = "";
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

  const commaIndex = line.indexOf(",");
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

export function extractIds(csvContent: string): string[] {
  const normalized = csvContent.replace(/^\uFEFF/, "");
  const lines = normalized.split(/\r?\n/);
  const ids: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") {
      continue;
    }
    ids.push(parseFirstColumn(line));
  }

  return ids;
}

export interface CheckResult {
  exitCode: 0 | 1 | 2;
  duplicates: string[];
  error?: string;
}

export function checkFiles(filePaths: string[]): CheckResult {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const filePath of filePaths) {
    let content: string;
    try {
      content = readFileSync(filePath, "utf8");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        duplicates: [],
        error: `Error: cannot read "${filePath}": ${message}`,
      };
    }

    for (const id of extractIds(content)) {
      if (seen.has(id)) {
        duplicates.add(id);
      } else {
        seen.add(id);
      }
    }
  }

  if (duplicates.size > 0) {
    return {
      exitCode: 1,
      duplicates: Array.from(duplicates),
    };
  }

  return {
    exitCode: 0,
    duplicates: [],
  };
}

export function main(argv: string[]): number {
  if (argv.includes("--help") || argv.includes("-h")) {
    process.stdout.write(USAGE);
    return 0;
  }

  const files = argv.filter((arg) => arg !== "--");
  if (files.length === 0) {
    process.stderr.write("Error: at least one CSV file argument is required.\n\n");
    process.stderr.write(USAGE);
    return 2;
  }

  const result = checkFiles(files);
  if (result.exitCode === 2) {
    process.stderr.write(`${result.error}\n`);
    return 2;
  }

  if (result.exitCode === 1) {
    for (const id of result.duplicates) {
      process.stdout.write(`${id}\n`);
    }
    return 1;
  }

  return 0;
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  process.exitCode = main(process.argv.slice(2));
}
