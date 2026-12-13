import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [options] <file.csv> [file2.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found (or --help)
  1  One or more repeated ids found (printed to stdout)
  2  A file could not be read or arguments are invalid
`;

/**
 * Extract the first column value from a single CSV line.
 * Handles both unquoted fields and RFC 4180 double-quoted fields.
 */
export function extractFirstColumn(line: string): string {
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

/**
 * Return unique repeated ids in the first column of a CSV string,
 * preserving the order in which each duplicate is first detected.
 * The first line is treated as a header and skipped.
 */
export function findDuplicateIds(csvContent: string): string[] {
  const normalized = csvContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");

  const seen = new Set<string>();
  const duplicates: string[] = [];
  const reported = new Set<string>();

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line === "") {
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

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function run(args: string[]): RunResult {
  const files: string[] = [];
  let parsingOptions = true;

  for (const arg of args) {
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

  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];
  let hasReadError = false;
  let hasDuplicates = false;
  const multipleFiles = files.length > 1;

  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, "utf8");
    } catch (err) {
      hasReadError = true;
      const message = err instanceof Error ? err.message : String(err);
      stderrLines.push(`Error reading ${file}: ${message}`);
      continue;
    }

    const duplicates = findDuplicateIds(content);
    if (duplicates.length > 0) {
      hasDuplicates = true;
      for (const id of duplicates) {
        stdoutLines.push(multipleFiles ? `${file}: ${id}` : id);
      }
    }
  }

  const exitCode = hasReadError ? 2 : hasDuplicates ? 1 : 0;
  return {
    exitCode,
    stdout: stdoutLines.length > 0 ? `${stdoutLines.join("\n")}\n` : "",
    stderr: stderrLines.length > 0 ? `${stderrLines.join("\n")}\n` : "",
  };
}

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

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
