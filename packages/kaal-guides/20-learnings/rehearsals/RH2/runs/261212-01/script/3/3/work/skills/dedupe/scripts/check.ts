#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `Usage: node check.ts [--help] <file.csv> [file2.csv ...]

Check one or more CSV files for repeated ids in the first column.
The first line of each file is treated as a header and skipped.

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (each repeated id is printed to stdout)
  2  A file could not be read or no input files were provided
`;

/**
 * Extract the first column value from a single CSV line, supporting RFC 4180
 * double-quoted fields as well as plain comma-separated values.
 */
export function parseFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = '';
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

  const commaIndex = line.indexOf(',');
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

/**
 * Return each repeated id in the first column of a CSV string, in order of
 * first repetition. The first non-empty line is treated as a header.
 */
export function findRepeatedIds(content: string): string[] {
  const lines = content.split(/\r?\n/);
  const seen = new Set<string>();
  const repeated: string[] = [];
  const reported = new Set<string>();

  let skippedHeader = false;
  for (const rawLine of lines) {
    if (rawLine.trim() === '') {
      continue;
    }
    if (!skippedHeader) {
      skippedHeader = true;
      continue;
    }
    const id = parseFirstColumn(rawLine);
    if (seen.has(id)) {
      if (!reported.has(id)) {
        reported.add(id);
        repeated.push(id);
      }
    } else {
      seen.add(id);
    }
  }

  return repeated;
}

export function run(args: string[]): { exitCode: number; stdout: string; stderr: string } {
  if (args.includes('--help') || args.includes('-h')) {
    return { exitCode: 0, stdout: USAGE, stderr: '' };
  }

  const files = args[0] === '--' ? args.slice(1) : args;
  if (files.length === 0) {
    return { exitCode: 2, stdout: '', stderr: `Error: no CSV files provided.\n\n${USAGE}` };
  }

  const repeatedIds: string[] = [];
  const stderrLines: string[] = [];
  let hadReadError = false;

  for (const file of files) {
    let content: string;
    try {
      content = readFileSync(file, 'utf8');
    } catch (err) {
      hadReadError = true;
      const message = err instanceof Error ? err.message : String(err);
      stderrLines.push(`Error reading ${file}: ${message}`);
      continue;
    }

    const fileRepeated = findRepeatedIds(content);
    for (const id of fileRepeated) {
      repeatedIds.push(id);
    }
  }

  const stdout = repeatedIds.length > 0 ? `${repeatedIds.join('\n')}\n` : '';
  const stderr = stderrLines.length > 0 ? `${stderrLines.join('\n')}\n` : '';

  if (hadReadError) {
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
