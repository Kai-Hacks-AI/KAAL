#!/usr/bin/env node
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node check.ts [--help] <csv-file>...

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout)
  2  A file could not be read or no files were provided
`;

/**
 * Extracts the first column value from a single CSV line,
 * handling RFC 4180 quoted fields and escaped quotes.
 */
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
          return value;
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

/**
 * Returns the list of repeated first-column ids (in order of first repetition)
 * from a CSV string whose first line is a header.
 */
export function findDuplicateIds(csvText: string): string[] {
  const normalized = csvText.startsWith("\uFEFF") ? csvText.slice(1) : csvText;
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

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(argv: string[]): RunResult {
  if (argv.includes("--help") || argv.includes("-h")) {
    return { exitCode: 0, stdout: USAGE, stderr: "" };
  }

  const files = argv;
  if (files.length === 0) {
    return {
      exitCode: 2,
      stdout: "",
      stderr: `Error: no CSV files provided.\n\n${USAGE}`,
    };
  }

  const fileContents: Array<{ file: string; content: string }> = [];
  for (const file of files) {
    try {
      const content = readFileSync(file, "utf8");
      fileContents.push({ file, content });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        stdout: "",
        stderr: `Error: cannot read "${file}": ${message}\n`,
      };
    }
  }

  const outputLines: string[] = [];
  const multipleFiles = fileContents.length > 1;

  for (const { file, content } of fileContents) {
    const duplicates = findDuplicateIds(content);
    for (const id of duplicates) {
      outputLines.push(multipleFiles ? `${file}: ${id}` : id);
    }
  }

  if (outputLines.length > 0) {
    return {
      exitCode: 1,
      stdout: `${outputLines.join("\n")}\n`,
      stderr: "",
    };
  }

  return { exitCode: 0, stdout: "", stderr: "" };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(entry);
  } catch {
    return false;
  }
}

if (isMainModule()) {
  const result = run(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exit(result.exitCode);
}
