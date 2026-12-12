import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const USAGE = `Usage: node scripts/check.ts <csv-file>...

Check each CSV file for repeated ids in the first column (the first line is a header).

Options:
  -h, --help    Show this help message and exit 0

Exit codes:
  0  No repeated ids found
  1  One or more repeated ids found (printed one per line to stdout)
  2  A file could not be read or invalid arguments
`;

export function extractFirstColumn(line: string): string {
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
  const normalized = csvContent.replace(/^\uFEFF/, '');
  const lines = normalized.split(/\r?\n/);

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

export function runCli(
  argv: string[],
  io: {
    stdout: (text: string) => void;
    stderr: (text: string) => void;
  } = {
    stdout: (text) => process.stdout.write(text),
    stderr: (text) => process.stderr.write(text),
  },
): number {
  if (argv.includes('--help') || argv.includes('-h')) {
    io.stdout(USAGE);
    return 0;
  }

  const filePaths = argv.filter((arg) => arg !== '');
  if (filePaths.length === 0) {
    io.stderr(USAGE);
    return 2;
  }

  const allRepeated = new Set<string>();

  for (const filePath of filePaths) {
    let content: string;
    try {
      content = readFileSync(filePath, 'utf8');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      io.stderr(`Error reading ${filePath}: ${message}\n`);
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

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    return import.meta.url === pathToFileURL(entry).href;
  }
}

if (isMainModule()) {
  process.exitCode = runCli(process.argv.slice(2));
}
