/** What the last answer of GitHub said about one bucket of the rate limit. Only what a header said is here. */
export interface BucketFact { limit?: number; remaining?: number; resetAt?: string }

/** What a counter holds: the calls made, by operation, and the last thing GitHub said about each bucket. Nothing of a call but its operation and status. */
export interface CallSnapshot {
  /** Whose calls these are: the one authority (the workflow token, an App's installation) the counter was made for. */
  readonly authority: string;
  readonly calls: number;
  readonly operations: Readonly<Record<string, number>>;
  readonly buckets: Readonly<Record<string, Readonly<BucketFact>>>;
}

export interface CallCounter {
  /** Counts one call. `headers` are those of GitHub's answer, when there was one. */
  record(call: { method: string; path: string; status?: number; headers?: Record<string, string> }): void;
  snapshot(): CallSnapshot;
}

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** The buckets GitHub documents. Any other name is counted as `unknown` until a Change adds it: a name from a header is never trusted to be only a name. */
const BUCKETS = new Set(["core", "search", "code_search", "graphql", "integration_manifest", "source_import", "code_scanning_upload", "actions_runner_registration", "scim", "dependency_snapshots", "audit_log", "code_scanning_autofix"]);
const whole = (value: unknown): number | undefined => (typeof value === "string" && /^\d+$/.test(value.trim()) ? Number(value) : undefined);

/** The operation a call is: its method and its path with the repository, numbers, commits and branch names replaced. */
export function operationOf(method: string, path: string): string {
  const parts = path.split("?")[0].split("/");
  const named = parts.map((part, i) => {
    if (parts[i - 1] === "repos") return "{owner}";
    if (parts[i - 2] === "repos") return "{repo}";
    if (parts[i - 1] === "branches") return "{branch}";
    if (/^\d+$/.test(part)) return "{id}";
    if (/^[0-9a-f]{40}$/i.test(part)) return "{sha}";
    return part;
  });
  return `${method.toUpperCase()} ${named.join("/").slice(0, 200)}`;
}

const AUTHORITY = /^[a-z][a-z0-9-]{0,31}$/;

/** A counter belongs to one authority, so the budgets of two authorities that share a resource name (`core` of the workflow token and `core` of an App installation) are never one figure. */
export function createCallCounter({ authority }: { authority: string }): CallCounter {
  if (typeof authority !== "string" || !AUTHORITY.test(authority) || /^gh[pousr]-/.test(authority)) throw new TypeError("a counter is made for one authority, named in lower-case words and digits");
  let calls = 0;
  const operations: Record<string, number> = {};
  const buckets: Record<string, BucketFact> = {};
  return {
    record({ method, path, status, headers }) {
      calls += 1;
      const operation = operationOf(method, path);
      operations[operation] = (operations[operation] ?? 0) + 1;
      if (headers === undefined || status === undefined) return;
      const limit = whole(headers["x-ratelimit-limit"]);
      const remaining = whole(headers["x-ratelimit-remaining"]);
      const reset = whole(headers["x-ratelimit-reset"]);
      if (limit === undefined && remaining === undefined && reset === undefined) return;
      const name = BUCKETS.has(headers["x-ratelimit-resource"]) ? headers["x-ratelimit-resource"] : "unknown";
      buckets[name] = { ...(limit === undefined ? {} : { limit }), ...(remaining === undefined ? {} : { remaining }), ...(reset === undefined ? {} : { resetAt: new Date(reset * 1000).toISOString().replace(/\.\d+Z$/, "Z") }) };
    },
    snapshot: () => Object.freeze({ authority, calls, operations: Object.freeze({ ...operations }), buckets: Object.freeze(Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, Object.freeze({ ...v })]))) }),
  };
}

/** A fetch that counts every call it carries out and returns GitHub's answer, or throws its error, untouched. */
export function countedFetch(doFetch: Fetch, counter: CallCounter): Fetch {
  return async (url, init) => {
    const method = init?.method ?? "GET";
    const path = new URL(url).pathname;
    let response: Response;
    try { response = await doFetch(url, init); } catch (error) { counter.record({ method, path }); throw error; }
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => { headers[key.toLowerCase()] = value; });
    counter.record({ method, path, status: response.status, headers });
    return response;
  };
}

/** What GitHub said of a bucket still holds only while its reset time is known and has not come: without one, nothing says how long the figure stays true, so it is not current. */
const current = (fact: BucketFact, now: number): boolean => fact.resetAt !== undefined && Date.parse(fact.resetAt) > now;

const tightest = (snapshot: CallSnapshot, now: number): { bucket: string; fact: BucketFact } | undefined => {
  let best: { bucket: string; fact: BucketFact } | undefined;
  for (const [bucket, fact] of Object.entries(snapshot.buckets)) {
    if (!current(fact, now) || fact.remaining === undefined) continue;
    if (best === undefined || fact.remaining < (best.fact.remaining as number)) best = { bucket, fact };
  }
  return best;
};

/** The measures of Controls' reporting (controls/C180): only what was measured. A measure that was not made is absent, never zero. */
export function callMeasurements(snapshot: CallSnapshot, { now }: { now: number }): Record<string, number> {
  const out: Record<string, number> = {};
  if (snapshot.calls > 0) {
    out["platform-calls"] = snapshot.calls;
    for (const [operation, n] of Object.entries(snapshot.operations)) out[`platform-calls-${operation}`] = n;
  }
  const tight = tightest(snapshot, now);
  if (tight !== undefined) {
    out["platform-budget-remaining"] = tight.fact.remaining as number;
    if (tight.fact.limit !== undefined) out["platform-budget-limit"] = tight.fact.limit;
    out["platform-budget-reset-in"] = Math.max(0, Math.ceil((Date.parse(tight.fact.resetAt as string) - now) / 1000));
  }
  return out;
}

/** The budget of a bucket as GitHub last said it, when that was none left and its reset has not come: what `classifyPlatformFailure` takes as `budget`. Nothing when it is not known, not spent or already reset. */
export function spentBudget(snapshot: CallSnapshot, bucket: string, { now }: { now: number }): { bucket: string; remaining: 0; limit?: number; resetAt?: string } | undefined {
  const fact = snapshot.buckets[bucket];
  if (fact === undefined || fact.remaining !== 0 || !current(fact, now)) return undefined;
  return { bucket, remaining: 0, ...(fact.limit === undefined ? {} : { limit: fact.limit }), ...(fact.resetAt === undefined ? {} : { resetAt: fact.resetAt }) };
}
