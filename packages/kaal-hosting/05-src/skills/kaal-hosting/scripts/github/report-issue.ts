import { classify, defaultGh } from "./gh.js";
import type { Gh } from "./types.js";

const PAGE = 100;
const MAX_PAGES = 10;
const MAX_BODY = 60_000;
type Item = any; // GitHub's answer; each field is read defensively below

export interface ReportIssueRequest {
  repo: string;
  title: string;
  /** `[a-z0-9-]`, up to 64: becomes a hidden first line of the body that finds the issue again. */
  marker: string;
  /** The label the issue carries and is found by; it must exist, and is never created here. */
  label: string;
  body: string;
  gh?: Gh;
  pauseMs?: number;
}

export type ReportIssueResult =
  | { action: "created" | "edited" | "unchanged"; number: number }
  | { action: "refused"; reason: "AMBIGUOUS" | "UNREAD" | "TOO_LARGE" | "INVALID" }
  | { action: "failed"; cause: string };

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const line = (text: string) => (text.trim().split("\n")[0] ?? "").slice(0, 300);

async function ask(gh: Gh, args: string[], pauseMs: number): Promise<{ ok: true; value: Item } | { ok: false; cause: string }> {
  for (let attempt = 1; ; attempt++) {
    const result = await gh(args);
    if (result.status === 0) {
      try {
        return { ok: true, value: JSON.parse(result.stdout) };
      } catch {
        return { ok: false, cause: "GitHub's answer was not JSON" };
      }
    }
    // A write repeated after a failure in transit could have landed once already; only a read is repeated.
    if (args.includes("-X") || classify(result) !== "transient" || attempt === 4) return { ok: false, cause: line(result.stderr) || `status ${result.status}` };
    await pause(pauseMs * 2 ** (attempt - 1));
  }
}

/**
 * Keeps one open issue up to date: found by `label` and the hidden marker line among the open issues that are not pull requests, edited when
 * its body differs, left alone when it is the same, created once (with the label) when there is none. More than one match, or a list not read
 * to its end, is refused and nothing is written. It never closes, comments on, deletes, locks or assigns an issue and never creates a label.
 */
export async function upsertReportIssue(request: ReportIssueRequest): Promise<ReportIssueResult> {
  const { repo, title, marker, label, body } = request;
  const text = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
  if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo) || !text(title) || typeof marker !== "string" || !/^[a-z0-9-]{1,64}$/.test(marker) || !text(label) || typeof body !== "string") return { action: "refused", reason: "INVALID" };
  if (body.length > MAX_BODY) return { action: "refused", reason: "TOO_LARGE" };
  const gh = request.gh ?? defaultGh;
  const pauseMs = request.pauseMs ?? 1000;
  const first = `<!-- kaal-report:${marker} -->`;
  const full = `${first}\n${body}`;

  const matches: Item[] = [];
  for (let page = 1; ; page++) {
    const answer = await ask(gh, ["api", `repos/${repo}/issues?state=open&labels=${encodeURIComponent(label)}&per_page=${PAGE}&page=${page}`], pauseMs);
    if (!answer.ok || !Array.isArray(answer.value)) return { action: "refused", reason: "UNREAD" };
    for (const issue of answer.value) if (issue.pull_request === undefined && typeof issue.body === "string" && issue.body.split("\n", 1)[0].trim() === first) matches.push(issue);
    if (answer.value.length < PAGE) break;
    if (page >= MAX_PAGES) return { action: "refused", reason: "UNREAD" };
  }
  if (matches.length > 1) return { action: "refused", reason: "AMBIGUOUS" };

  if (matches.length === 0) {
    const made = await ask(gh, ["api", "-X", "POST", `repos/${repo}/issues`, "-f", `title=${title}`, "-f", `body=${full}`, "-f", `labels[]=${label}`], pauseMs);
    return made.ok && typeof made.value?.number === "number" ? { action: "created", number: made.value.number } : { action: "failed", cause: made.ok ? "GitHub did not give the new issue's number" : made.cause };
  }
  const held = matches[0];
  if (held.body === full && held.title === title) return { action: "unchanged", number: held.number };
  const edited = await ask(gh, ["api", "-X", "PATCH", `repos/${repo}/issues/${held.number}`, "-f", `title=${title}`, "-f", `body=${full}`], pauseMs);
  return edited.ok ? { action: "edited", number: held.number } : { action: "failed", cause: edited.cause };
}
