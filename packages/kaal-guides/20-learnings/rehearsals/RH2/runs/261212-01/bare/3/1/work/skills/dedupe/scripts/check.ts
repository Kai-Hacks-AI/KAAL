#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv> [file2.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0.

Exit codes:
  0  No repeated ids found (or --help was passed).
  1  One or more repeated ids found (each repeated id is printed to stdout).
  2  Invalid arguments or a file could not be read.
`;

/**
 * Parse the first column value from every non-empty record in a CSV string,
 * skipping the header record (the first record).
 */
export function extractFirstColumnIds(content: string): string[] {
  const text = content.startsWith("\uFEFF") ? content.slice(1) : content;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      field = "";
      if (!(row.length === 1 && row[0] === "")) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (!(row.length === 1 && row[0] === "")) {
      rows.push(row);
    }
  }

  // Skip the first record (header).
  return rows.slice(1).map((r) => r[0] ?? "");
}

export function findDuplicateIds(fileContents: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const content of fileContents) {
    const ids = extractFirstColumnIds(content);
    for (const id of ids) {
      if (seen.has(id)) {
        duplicates.add(id);
      } else {
        seen.add(id);
      }
    }
  }

  return Array.from(duplicates);
}

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(argv: string[]): RunResult {
  const files: string[] = [];
  let parsingOptions = true;

  for (const arg of argv) {
    if (parsingOptions && arg === "--") {
      parsingOptions = false;
      continue;
    }
    if (parsingOptions && (arg === "--help" || arg === "-h")) {
      return { exitCode: 0, stdout: USAGE, stderr: "" };
    }
    if (parsingOptions && arg.startsWith("-")) {
      return {
        exitCode: 2,
        stdout: "",
        stderr: `Error: unknown option '${arg}'. Run with --help for usage.\n`,
      };
    }
    files.push(arg);
  }

  if (files.length === 0) {
    return {
      exitCode: 2,
      stdout: "",
      stderr: "Error: no CSV files specified. Run with --help for usage.\n",
    };
  }

  const contents: string[] = [];
  for (const file of files) {
    try {
      contents.push(readFileSync(file, "utf8"));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        stdout: "",
        stderr: `Error: cannot read file '${file}': ${message}\n`,
      };
    }
  }

  const duplicates = findDuplicateIds(contents);
  if (duplicates.length > 0) {
    return {
      exitCode: 1,
      stdout: `${duplicates.join("\n")}\n`,
      stderr: "",
    };
  }

  return { exitCode: 0, stdout: "", stderr: "" };
}

const isMain =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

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
