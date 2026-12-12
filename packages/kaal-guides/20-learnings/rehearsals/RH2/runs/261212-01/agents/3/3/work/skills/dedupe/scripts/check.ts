import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv> [file2.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found (or --help was passed)
  1  One or more repeated ids found (each repeated id is printed to stdout)
  2  Missing arguments or a file could not be read
`;

export function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = "";
    let i = 1;
    while (i < line.length) {
      if (line[i] === '"') {
        if (line[i + 1] === '"') {
          value += '"';
          i += 2;
        } else {
          break;
        }
      } else {
        value += line[i];
        i += 1;
      }
    }
    return value;
  }

  const commaIndex = line.indexOf(",");
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

export function findRepeatedIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const repeated = new Set<string>();

  // Skip the header line (index 0).
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") {
      continue;
    }

    const id = parseFirstColumn(line);
    if (seen.has(id)) {
      repeated.add(id);
    } else {
      seen.add(id);
    }
  }

  return [...repeated];
}

export function run(
  args: string[],
  io: {
    stdout: (text: string) => void;
    stderr: (text: string) => void;
  } = {
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  },
): number {
  const files: string[] = [];
  let endOfOptions = false;

  for (const arg of args) {
    if (!endOfOptions && arg === "--") {
      endOfOptions = true;
      continue;
    }
    if (!endOfOptions && (arg === "--help" || arg === "-h")) {
      io.stdout(USAGE);
      return 0;
    }
    files.push(arg);
  }

  if (files.length === 0) {
    io.stderr(`Error: no CSV files provided.\n\n${USAGE}`);
    return 2;
  }

  const allRepeated = new Set<string>();

  for (const filePath of files) {
    let content: string;
    try {
      content = readFileSync(filePath, "utf8");
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      io.stderr(`Error: cannot read file "${filePath}": ${message}\n`);
      return 2;
    }

    for (const id of findRepeatedIds(content)) {
      allRepeated.add(id);
    }
  }

  if (allRepeated.size > 0) {
    for (const id of allRepeated) {
      io.stdout(`${id}\n`);
    }
    return 1;
  }

  return 0;
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  process.exitCode = run(process.argv.slice(2));
}
