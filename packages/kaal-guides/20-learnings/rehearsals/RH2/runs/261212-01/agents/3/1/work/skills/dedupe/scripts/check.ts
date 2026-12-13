#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <csv-file>...

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found (or --help)
  1  One or more repeated ids found (printed one per line to stdout)
  2  Usage error or a file could not be read
`;

export function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = "";
    for (let i = 1; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (line[i + 1] === '"') {
          value += '"';
          i += 1;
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

export function findDuplicateIds(csvContent: string): string[] {
  const normalized = csvContent.replace(/^\uFEFF/, "");
  const lines = normalized.split(/\r?\n/);

  const seen = new Set<string>();
  const duplicates: string[] = [];
  const reported = new Set<string>();

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      continue;
    }

    const id = parseFirstColumn(line);
    if (seen.has(id)) {
      if (!reported.has(id)) {
        reported.add(id);
        duplicates.push(id);
      }
    } else {
      seen.add(id);
    }
  }

  return duplicates;
}

export function run(argv: string[]): {
  exitCode: number;
  stdout: string;
  stderr: string;
} {
  const files: string[] = [];
  let endOfOptions = false;

  for (const arg of argv) {
    if (!endOfOptions && (arg === "--help" || arg === "-h")) {
      return { exitCode: 0, stdout: USAGE, stderr: "" };
    }
    if (!endOfOptions && arg === "--") {
      endOfOptions = true;
      continue;
    }
    if (!endOfOptions && arg.startsWith("-")) {
      return {
        exitCode: 2,
        stdout: "",
        stderr: `Unknown option: ${arg}\n\n${USAGE}`,
      };
    }
    files.push(arg);
  }

  if (files.length === 0) {
    return {
      exitCode: 2,
      stdout: "",
      stderr: `Error: at least one CSV file is required.\n\n${USAGE}`,
    };
  }

  const allDuplicates: string[] = [];
  const reportedGlobal = new Set<string>();

  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, "utf8");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        stdout: "",
        stderr: `Error: cannot read "${file}": ${message}\n`,
      };
    }

    for (const id of findDuplicateIds(content)) {
      if (!reportedGlobal.has(id)) {
        reportedGlobal.add(id);
        allDuplicates.push(id);
      }
    }
  }

  if (allDuplicates.length > 0) {
    return {
      exitCode: 1,
      stdout: `${allDuplicates.join("\n")}\n`,
      stderr: "",
    };
  }

  return { exitCode: 0, stdout: "", stderr: "" };
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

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
