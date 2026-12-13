#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv>...

Check CSV files for repeated ids in the first column (skipping the header line).

Options:
  -h, --help  Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout, one per line)
  2  A file could not be read or arguments are invalid
`;

export function extractFirstColumn(line: string): string {
  const trimmed = line.replace(/\r$/, "");
  if (trimmed.startsWith('"')) {
    let value = "";
    for (let i = 1; i < trimmed.length; i += 1) {
      const ch = trimmed[i];
      if (ch === '"') {
        if (trimmed[i + 1] === '"') {
          value += '"';
          i += 1;
        } else {
          break;
        }
      } else {
        value += ch;
      }
    }
    return value.trim();
  }

  const commaIndex = trimmed.indexOf(",");
  const raw = commaIndex === -1 ? trimmed : trimmed.slice(0, commaIndex);
  return raw.trim();
}

export function findDuplicateIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const duplicates: string[] = [];
  const reported = new Set<string>();

  // Skip the first line (header)
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      continue;
    }
    const id = extractFirstColumn(line);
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

export function run(args: string[]): {
  exitCode: number;
  stdout: string;
  stderr: string;
} {
  if (args.includes("--help") || args.includes("-h")) {
    return { exitCode: 0, stdout: USAGE, stderr: "" };
  }

  if (args.length === 0) {
    return { exitCode: 2, stdout: "", stderr: USAGE };
  }

  const allDuplicates: string[] = [];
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

    const duplicates = findDuplicateIds(content);
    for (const id of duplicates) {
      allDuplicates.push(id);
    }
  }

  if (errors.length > 0) {
    return {
      exitCode: 2,
      stdout: allDuplicates.length > 0 ? `${allDuplicates.join("\n")}\n` : "",
      stderr: `${errors.join("\n")}\n`,
    };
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

function main(): void {
  const result = run(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exitCode = result.exitCode;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main();
}
