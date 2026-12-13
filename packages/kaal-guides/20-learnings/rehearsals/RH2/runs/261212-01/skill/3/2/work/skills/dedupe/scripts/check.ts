#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node scripts/check.ts <csv-file> [<csv-file> ...]

Check CSV files for repeated ids in the first column (skipping the header line).

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed one per line to stdout)
  2  A file could not be read or no files were provided
`;

/**
 * Extract the first column value from a single CSV line.
 * Supports unquoted fields and RFC 4180 double-quoted fields.
 */
export function extractFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = "";
    let i = 1;
    while (i < line.length) {
      const ch = line[i];
      if (ch === '"') {
        if (line[i + 1] === '"') {
          value += '"';
          i += 2;
          continue;
        }
        break;
      }
      value += ch;
      i += 1;
    }
    return value;
  }

  const commaIndex = line.indexOf(",");
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

/**
 * Return the list of repeated ids in the first column of a CSV string,
 * skipping the first (header) line and ignoring blank lines.
 * Each repeated id is returned once, in the order its repetition is first seen.
 */
export function findRepeatedIds(csvContent: string): string[] {
  const normalized = csvContent.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");

  const seen = new Set<string>();
  const repeatedSet = new Set<string>();
  const repeated: string[] = [];

  // Skip index 0 (the header line)
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      continue;
    }
    const id = extractFirstColumn(line);
    if (seen.has(id)) {
      if (!repeatedSet.has(id)) {
        repeatedSet.add(id);
        repeated.push(id);
      }
    } else {
      seen.add(id);
    }
  }

  return repeated;
}

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(args: string[]): CliResult {
  if (args.includes("--help") || args.includes("-h")) {
    return { exitCode: 0, stdout: USAGE, stderr: "" };
  }

  if (args.length === 0) {
    return {
      exitCode: 2,
      stdout: "",
      stderr: "Error: no CSV files provided. Run with --help for usage.\n",
    };
  }

  const allRepeated: string[] = [];
  const errors: string[] = [];

  for (const filePath of args) {
    let content: string;
    try {
      content = readFileSync(filePath, "utf8");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(`Error reading ${filePath}: ${message}`);
      continue;
    }

    const repeated = findRepeatedIds(content);
    for (const id of repeated) {
      allRepeated.push(id);
    }
  }

  if (errors.length > 0) {
    return {
      exitCode: 2,
      stdout: allRepeated.length > 0 ? `${allRepeated.join("\n")}\n` : "",
      stderr: `${errors.join("\n")}\n`,
    };
  }

  if (allRepeated.length > 0) {
    return {
      exitCode: 1,
      stdout: `${allRepeated.join("\n")}\n`,
      stderr: "",
    };
  }

  return { exitCode: 0, stdout: "", stderr: "" };
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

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
