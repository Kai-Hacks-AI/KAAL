#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `Usage: node skills/dedupe/scripts/check.ts [--help] <file.csv> [file2.csv ...]

Check CSV files for repeated ids in the first column (skipping the first header line).

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed to stdout)
  2  A file could not be read or no files were provided
`;

function extractFirstColumn(line: string): string {
  if (line.startsWith('"')) {
    let value = '';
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

  const commaIndex = line.indexOf(',');
  return commaIndex === -1 ? line : line.slice(0, commaIndex);
}

export function findRepeatedIds(csvContent: string): string[] {
  const lines = csvContent.split(/\r?\n/);
  const seen = new Set<string>();
  const repeated = new Set<string>();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') {
      continue;
    }
    const id = extractFirstColumn(line);
    if (seen.has(id)) {
      repeated.add(id);
    } else {
      seen.add(id);
    }
  }

  return [...repeated];
}

export function run(args: string[]): { exitCode: number; stdout: string; stderr: string } {
  if (args.includes('--help') || args.includes('-h')) {
    return { exitCode: 0, stdout: USAGE, stderr: '' };
  }

  if (args.length === 0) {
    return { exitCode: 2, stdout: '', stderr: `Error: no CSV files provided.\n\n${USAGE}` };
  }

  const allRepeated: string[] = [];

  for (const filePath of args) {
    let content: string;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { exitCode: 2, stdout: '', stderr: `Error reading ${filePath}: ${message}\n` };
    }

    for (const id of findRepeatedIds(content)) {
      allRepeated.push(id);
    }
  }

  if (allRepeated.length > 0) {
    return { exitCode: 1, stdout: `${allRepeated.join('\n')}\n`, stderr: '' };
  }

  return { exitCode: 0, stdout: '', stderr: '' };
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
