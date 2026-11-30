import { classify, defaultGh } from "./gh.js";
import { type Gh, type Unknown, unknown } from "./types.js";

const PAGE = 100;
const MAX_PAGES = 10;
const GITHUB_CAP = 1000;
const DEFAULT_MAX_BYTES = 2 * 1024 * 1024;
type Item = any; // GitHub's answer; each field is read defensively below

/** One run of a workflow, as GitHub lists it. `conclusion` is `null` while the run is not finished, never a guess. */
export interface RunFact {
  id: number;
  headSha: string;
  status: string;
  conclusion: string | null;
  createdAt: string;
  event: string;
  pullRequests: number[];
}

export interface ListRunsOptions {
  repo: string;
  /** The workflow's file name or id. */
  workflow: string;
  event?: string;
  branch?: string;
  /** An ISO time: only runs created at or after it are listed. */
  since: string;
  gh?: Gh;
  /** Milliseconds before the first repeat of a call that failed in transit; it doubles each time. Default 1000. */
  pauseMs?: number;
}

/** `complete`: the history after `since` was read to its end. `partial`: it was not, and `cause` says why. */
export type RunsRead = { read: "complete"; runs: RunFact[] } | { read: "partial"; cause: string; runs: RunFact[] } | Unknown;

export interface JobRead {
  jobId: number;
  name: string;
  conclusion: string | null;
  /** `read`: the log, whole. `expired`: GitHub no longer holds it. `unreadable`: refused or failed. `too-large`: more than `maxBytes`; the log is dropped, never cut. */
  read: "read" | "expired" | "unreadable" | "too-large";
  log?: string;
  cause?: string;
}

export interface ReadRunJobsOptions {
  repo: string;
  runId: number;
  /** The names of the jobs whose logs are read; every job when none is given. */
  jobs?: string[];
  maxBytes?: number;
  gh?: Gh;
  pauseMs?: number;
}

export type RunJobsRead = { jobs: JobRead[]; absent: string[] } | Unknown;

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const line = (text: string) => (text.trim().split("\n")[0] ?? "").slice(0, 300);
const REPO = /^[\w.-]+\/[\w.-]+$/;

type Answer = { ok: true; text: string } | { ok: false; cause: string; stderr: string };

/** One call through the caller's `gh`, repeated three times when it failed in transit; a refusal or any other failure is returned at once. */
async function ask(gh: Gh, args: string[], pauseMs: number): Promise<Answer> {
  for (let attempt = 1; ; attempt++) {
    const result = await gh(args);
    if (result.status === 0) return { ok: true, text: result.stdout };
    if (classify(result) !== "transient" || attempt === 4) return { ok: false, cause: line(result.stderr) || `status ${result.status}`, stderr: result.stderr };
    await pause(pauseMs * 2 ** (attempt - 1));
  }
}

async function askJson(gh: Gh, args: string[], pauseMs: number): Promise<{ ok: true; value: Item } | { ok: false; cause: string }> {
  const answer = await ask(gh, args, pauseMs);
  if (!answer.ok) return answer;
  try {
    return { ok: true, value: JSON.parse(answer.text) };
  } catch {
    return { ok: false, cause: "GitHub's answer was not JSON" };
  }
}

/**
 * The runs of one workflow created at or after `since`, newest first, each once. A history read to its end is `complete`; one cut by a page
 * cap, by GitHub's cap of 1000 results for a filtered listing, or by a failure after the first page is `partial` with the cause and what was
 * read. Nothing read is `{ unknown, reason }`, never an empty list.
 */
export async function listRuns(options: ListRunsOptions): Promise<RunsRead> {
  const { repo, workflow, event, branch, since } = options;
  if (typeof repo !== "string" || !REPO.test(repo)) return unknown(`${JSON.stringify(repo)} is not owner/name`);
  if (typeof workflow !== "string" || !/^[\w.-]+$/.test(workflow)) return unknown(`${JSON.stringify(workflow)} is not a workflow file name or id`);
  if (typeof since !== "string" || Number.isNaN(Date.parse(since))) return unknown(`${JSON.stringify(since)} is not a time`);
  const gh = options.gh ?? defaultGh;
  const pauseMs = options.pauseMs ?? 1000;
  const filters = [...(event === undefined ? [] : [`event=${encodeURIComponent(event)}`]), ...(branch === undefined ? [] : [`branch=${encodeURIComponent(branch)}`]), `created=${encodeURIComponent(`>=${since}`)}`];
  const seen = new Set<number>();
  const runs: RunFact[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const answer = await askJson(gh, ["api", `repos/${repo}/actions/workflows/${workflow}/runs?per_page=${PAGE}&page=${page}&${filters.join("&")}`], pauseMs);
    if (!answer.ok) return page === 1 ? unknown(`the runs of ${workflow} could not be read: ${answer.cause}`) : { read: "partial", cause: `page ${page} could not be read: ${answer.cause}`, runs };
    const rows: Item[] = Array.isArray(answer.value?.workflow_runs) ? answer.value.workflow_runs : [];
    for (const r of rows) {
      if (seen.has(r.id)) continue;
      seen.add(r.id);
      runs.push({
        id: r.id, headSha: r.head_sha, status: r.status, conclusion: r.conclusion ?? null, createdAt: r.created_at, event: r.event,
        pullRequests: Array.isArray(r.pull_requests) ? r.pull_requests.map((p: Item) => p.number) : [],
      });
    }
    const total = typeof answer.value?.total_count === "number" ? answer.value.total_count : rows.length;
    if (total >= GITHUB_CAP && page * PAGE >= GITHUB_CAP) return { read: "partial", cause: `GitHub lists at most ${GITHUB_CAP} results for a filtered listing, and this one holds ${total >= GITHUB_CAP ? "that many or more" : total}`, runs };
    if (rows.length < PAGE || page * PAGE >= total) return { read: "complete", runs };
  }
  return { read: "partial", cause: `the listing was cut after ${MAX_PAGES} pages`, runs };
}

/**
 * The jobs of a run's latest attempt and, for each job named in `jobs`, its log. A job not named is not fetched. A log that could not be read
 * says why and holds no text; a log over `maxBytes` is dropped, never cut. The log is text any step can write: it is returned as data and
 * nothing here reads a verdict from it. A jobs list that could not be read is `{ unknown, reason }`.
 */
export async function readRunJobs(options: ReadRunJobsOptions): Promise<RunJobsRead> {
  const { repo, runId, jobs: names } = options;
  if (typeof repo !== "string" || !REPO.test(repo)) return unknown(`${JSON.stringify(repo)} is not owner/name`);
  if (!Number.isInteger(runId) || runId <= 0) return unknown(`${JSON.stringify(runId)} is not a run id`);
  const gh = options.gh ?? defaultGh;
  const pauseMs = options.pauseMs ?? 1000;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const all: Item[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const answer = await askJson(gh, ["api", `repos/${repo}/actions/runs/${runId}/jobs?filter=latest&per_page=${PAGE}&page=${page}`], pauseMs);
    if (!answer.ok) return unknown(`the jobs of run ${runId} could not be read: ${answer.cause}`);
    const rows: Item[] = Array.isArray(answer.value?.jobs) ? answer.value.jobs : [];
    all.push(...rows);
    const total = typeof answer.value?.total_count === "number" ? answer.value.total_count : rows.length;
    if (rows.length < PAGE || all.length >= total) break;
    if (page === MAX_PAGES) return unknown(`run ${runId} holds more than ${all.length} jobs`);
  }
  const wanted = names === undefined ? all : all.filter((j) => names.includes(j.name));
  const read: JobRead[] = [];
  for (const job of wanted) {
    const fact = { jobId: job.id as number, name: job.name as string, conclusion: (job.conclusion ?? null) as string | null };
    const answer = await ask(gh, ["api", `repos/${repo}/actions/jobs/${job.id}/logs`], pauseMs);
    if (!answer.ok) read.push({ ...fact, read: /HTTP 410\b|expired/i.test(answer.stderr) ? "expired" : "unreadable", cause: answer.cause });
    else if (Buffer.byteLength(answer.text) > maxBytes) read.push({ ...fact, read: "too-large", cause: `the log is longer than ${maxBytes} bytes` });
    else read.push({ ...fact, read: "read", log: answer.text });
  }
  const held = new Set(all.map((j) => j.name));
  return { jobs: read, absent: (names ?? []).filter((n) => !held.has(n)) };
}
