// runCommand: run a command line in a folder, the same on every OS (HOSTS CHG4, REQ7). The line is parsed here, never by a shell.
// Words, quotes and the pipe `|` are the whole grammar. `&&`, `;`, `$` and redirections are plain text. Erasable TypeScript syntax, Node 24 or later.
import { spawn } from 'node:child_process';
import { statSync } from 'node:fs';

export type Stage = { command: string; started: boolean; exitCode?: number; signal?: string; stderr?: string; reason?: string };
export type Report = {
  started: boolean;
  stages: Stage[];
  stdout: string;
  stderr: string;
  firstFailingStage?: number;
  notStartedStage?: number;
  reason?: string;
};

// Splits a command line into stages of words. Quotes group a word and are removed; there are no escapes, so a Windows path stays a path.
export function parse(line: string): { stages: string[][] } | { problem: string } {
  const stages: string[][] = [[]];
  let word: string | undefined;
  let quote: string | undefined;
  const end = () => { if (word !== undefined) { stages[stages.length - 1].push(word); word = undefined; } };
  for (const c of line) {
    if (quote) { if (c === quote) quote = undefined; else word = (word ?? '') + c; }
    else if (c === '"' || c === "'") { quote = c; word ??= ''; }
    else if (c === '|') { end(); stages.push([]); }
    else if (/\s/.test(c)) end();
    else word = (word ?? '') + c;
  }
  if (quote) return { problem: 'a quote is not closed' };
  end();
  if (stages.some((s) => s.length === 0)) return { problem: 'a stage of the pipeline is empty' };
  return { stages };
}

// An invalid invocation of HOSTS itself: it has no report, because it is no observation of any command line.
export class InvalidInvocation extends Error {
  override name = 'InvalidInvocation';
}

export function runCommand(input: { commandLine: string; cwd: string }): Promise<Report> {
  if (typeof input.commandLine !== 'string' || input.commandLine.trim() === '') return Promise.reject(new InvalidInvocation('the command line is empty'));
  const parsed = parse(input.commandLine);
  if ('problem' in parsed) return Promise.reject(new InvalidInvocation(parsed.problem));
  try { if (!statSync(input.cwd).isDirectory()) return Promise.reject(new InvalidInvocation(`the folder ${input.cwd} is not a folder`)); }
  catch { return Promise.reject(new InvalidInvocation(`the folder ${input.cwd} does not exist`)); }

  const stages: Stage[] = parsed.stages.map((words) => ({ command: words.join(' '), started: false }));
  const stderrs: string[] = stages.map(() => '');
  let stdout = '';
  const children: ReturnType<typeof spawn>[] = [];
  const exits = parsed.stages.map((words, i) => new Promise<void>((done) => {
    const child = spawn(words[0], words.slice(1), { cwd: input.cwd, shell: false, stdio: ['pipe', 'pipe', 'pipe'] });
    children[i] = child;
    let settled = false;
    const finish = () => { if (!settled) { settled = true; done(); } };
    child.on('spawn', () => { stages[i].started = true; });
    child.on('error', (e: NodeJS.ErrnoException) => { if (!stages[i].started) { stages[i].reason = e.code === 'ENOENT' ? `${words[0]} was not found` : `${words[0]} could not start (${e.code ?? e.message})`; finish(); } });
    child.on('close', (code, signal) => {
      if (stages[i].started) { if (code !== null) stages[i].exitCode = code; if (signal) stages[i].signal = signal; }
      finish();
    });
    child.stderr.on('data', (c) => { stderrs[i] += c; });
    child.stdin.on('error', () => { /* a stage that did not start or closed early takes no input */ });
    if (i === parsed.stages.length - 1) child.stdout.on('data', (c) => { stdout += c; });
  }));
  // Connect each stage to the next. A stage that did not start still drains the one before it, so nothing blocks.
  for (let i = 0; i + 1 < children.length; i++) { children[i].stdout!.pipe(children[i + 1].stdin!); children[i].stdout!.on('error', () => {}); }
  children[0].stdin!.end();

  return Promise.all(exits).then(() => {
    stages.forEach((s, i) => { if (s.started) s.stderr = stderrs[i]; });
    const missing = stages.findIndex((s) => !s.started);
    const failing = stages.findIndex((s) => s.started && (s.exitCode !== 0 || s.signal !== undefined));
    const report: Report = { started: stages.some((s) => s.started), stages, stdout, stderr: stderrs.join('') };
    if (failing >= 0) report.firstFailingStage = failing;
    if (missing >= 0) { report.notStartedStage = missing; report.reason = stages[missing].reason; }
    if (!report.started) { report.stdout = ''; }
    return report;
  });
}
