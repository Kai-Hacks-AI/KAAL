import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv> [file2.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help  Show this help message and exit 0.

Exit codes:
  0  No repeated ids found (or --help shown).
  1  One or more repeated ids found (each repeated id is printed to stdout).
  2  A file could not be read or arguments are invalid.
`;

/**
 * Extract the first column value from a single CSV line.
 * Handles basic RFC 4180 quoting (double-quoted fields with "" escapes).
 */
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
  const raw = commaIndex === -1 ? line : line.slice(0, commaIndex);
  return raw.trim();
}

/**
 * Return the list of repeated ids (in order of first repetition, deduplicated)
 * from the first column of CSV text, skipping the header line and blank lines.
 */
export function findDuplicateIds(csvContent: string): string[] {
  const normalized = csvContent.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");

  const seen = new Set<string>();
  const duplicates = new Set<string>();

  // Skip index 0 (header row)
  for (let i = 1; i < lines.length; i++) {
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

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(args: string[]): RunResult {
  const files: string[] = [];
  let endOfOptions = false;

  for (const arg of args) {
    if (!endOfOptions) {
      if (arg === "--") {
        endOfOptions = true;
        continue;
      }
      if (arg === "--help" || arg === "-h") {
        return { exitCode: 0, stdout: USAGE, stderr: "" };
      }
      if (arg.startsWith("-")) {
        return {
          exitCode: 2,
          stdout: "",
          stderr: `Unknown option: ${arg}\n\n${USAGE}`,
        };
      }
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

  const repeatedIds: string[] = [];
  const errors: string[] = [];

  for (const filePath of files) {
    let content: string;
    try {
      content = readFileSync(filePath, "utf8");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(`Error reading ${filePath}: ${message}`);
      continue;
    }

    const dups = findDuplicateIds(content);
    for (const id of dups) {
      repeatedIds.push(id);
    }
  }

  const stdout = repeatedIds.length > 0 ? `${repeatedIds.join("\n")}\n` : "";
  const stderr = errors.length > 0 ? `${errors.join("\n")}\n` : "";

  if (errors.length > 0) {
    return { exitCode: 2, stdout, stderr };
  }

  if (repeatedIds.length > 0) {
    return { exitCode: 1, stdout, stderr };
  }

  return { exitCode: 0, stdout, stderr };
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
