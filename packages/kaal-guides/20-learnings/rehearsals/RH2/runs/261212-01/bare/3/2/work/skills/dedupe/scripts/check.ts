#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const USAGE = `Usage: node skills/dedupe/scripts/check.ts <file.csv> [file2.csv ...]

Check CSV files for repeated ids in the first column (skipping the first header line).

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout)
  2  A file could not be read or no files were provided
`;

export function extractFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = '';
    for (let i = 1; i < line.length; i++) {
      if (line[i] === '"') {
        if (line[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          return value;
        }
      } else {
        value += line[i];
      }
    }
    return value;
  }

  const commaIndex = line.indexOf(',');
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

export function findDuplicateIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      continue;
    }
    const id = extractFirstColumn(line);
    if (seen.has(id)) {
      duplicates.add(id);
    } else {
      seen.add(id);
    }
  }

  return Array.from(duplicates);
}

export function runCli(args: string[]): {
  exitCode: number;
  stdout: string;
  stderr: string;
} {
  if (args.includes('--help') || args.includes('-h')) {
    return { exitCode: 0, stdout: USAGE, stderr: '' };
  }

  if (args.length === 0) {
    return {
      exitCode: 2,
      stdout: '',
      stderr: `Error: no CSV files provided.\n\n${USAGE}`,
    };
  }

  const allDuplicates = new Set<string>();

  for (const filePath of args) {
    let content: string;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        exitCode: 2,
        stdout: '',
        stderr: `Error: cannot read "${filePath}": ${message}\n`,
      };
    }

    const duplicates = findDuplicateIds(content);
    for (const id of duplicates) {
      allDuplicates.add(id);
    }
  }

  if (allDuplicates.size > 0) {
    return {
      exitCode: 1,
      stdout: `${Array.from(allDuplicates).join('\n')}\n`,
      stderr: '',
    };
  }

  return { exitCode: 0, stdout: '', stderr: '' };
}

const isMain =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const result = runCli(process.argv.slice(2));
  if (result.stdout) {
    process.stdout.write(result.stdout);
  }
  if (result.stderr) {
    process.stderr.write(result.stderr);
  }
  process.exit(result.exitCode);
}
