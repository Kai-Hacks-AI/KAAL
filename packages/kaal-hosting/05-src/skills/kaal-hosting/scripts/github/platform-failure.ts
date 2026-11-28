// The one typed failure of a platform call (hosting/F115): what kind it was, from what evidence, what was asked and where, and what GitHub
// itself said. It holds no header, no token, no key and no address: only the limit figures read from the headers, and the platform's own
// message with every credential shape taken out. A caller (the Apps' adapters here, a check reading with the workflow token elsewhere)
// hands over what it saw and gets this back, so that a rate limit, a refusal, a missing object, a lost connection and a switched-off setting
// are never told apart by reading text.
export type FailureKind = "rate-limited" | "forbidden" | "not-found" | "network" | "setting" | "other";
export type FailureBasis = "answer" | "text" | "budget" | "corroborated";

export interface PlatformFailure {
  readonly kind: FailureKind;
  /**
   * What the kind rests on: the status and headers of an API answer (`answer`), a pattern in the platform's text (`text`), the exhausted
   * budget of the very bucket the call drew on (`budget`), or an independent read that confirmed what the text claimed (`corroborated`).
   */
  readonly basis: FailureBasis;
  readonly asked: string;
  readonly place: string;
  readonly status?: number;
  /** GitHub's own message, as it said it, with credential shapes taken out; never Hosting's text. */
  readonly platformMessage?: string;
  /** Only with `kind: "other"`: the platform's text claims a cause that a limit could also produce, and nothing here tells which. */
  readonly ambiguous?: true;
  /** Only with `kind: "rate-limited"`. */
  readonly limit?: { readonly bucket: string; readonly remaining?: number; readonly resetAt?: string; readonly retryAfterSeconds?: number };
}

export interface PlatformAnswer {
  status?: number;
  /** Response headers; only the limit figures are read from them and none is kept. */
  headers?: Record<string, string>;
  body?: unknown;
  /** The `errors` of a GraphQL answer, which GitHub sends under status 200: the first one, its `type` and its `message`, is read. */
  errors?: unknown;
  /** A network failure, or whatever was thrown. */
  error?: unknown;
  /** The text of a check that is not an API answer (a job's log tail, a check's output). */
  text?: string;
  /** The bucket this call drew on (for example `core` of the workflow token, or of an installation): a budget counts only when it is of the same bucket. */
  bucket?: string;
  /** The budget seen when the call was made, from the caller's counter, with the bucket it is of. */
  budget?: { remaining: number; limit?: number; resetAt?: string; bucket?: string };
  /** What an independent read of the very setting or object showed: the claim of the text is believed only with it. */
  corroboration?: { confirms: "setting" | "not-found"; status: number };
}

const MESSAGE_CAP = 500;
const CREDENTIALS = [
  /gh[pousr]_[A-Za-z0-9]{16,}/g, /github_pat_[A-Za-z0-9_]{16,}/g, /Bearer\s+\S+/gi, /\beyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]*/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g,
];
const ADDRESS = /\b[a-z][a-z0-9+.-]*:\/\/\S+/gi;
const WORD = /^[a-z][a-z0-9_-]{0,31}$/i;
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
const RATE_TEXT = /api rate limit (exceeded|has been exceeded)|secondary rate limit|abuse detection|too many requests/i;
const SETTING_TEXT = /not supported on this repository|is not enabled|are not enabled|has been disabled|is disabled|must be enabled|please ensure that .* is enabled/i;
const NOT_FOUND_TEXT = /\bnot found\b/i;

/** One line of someone's words with every known secret, every credential shape and every address taken out, cut at `cap`. */
const clean = (text: string, secrets: readonly string[], cap = MESSAGE_CAP): string => {
  let out = text;
  for (const s of secrets) if (typeof s === "string" && s !== "") out = out.split(s).join("[removed]");
  for (const shape of CREDENTIALS) out = out.replace(shape, "[removed]");
  out = out.replace(ADDRESS, "[removed]");
  const line = out.split(/\r?\n/).map((l) => l.trim()).find((l) => l !== "") ?? "";
  return line.length > cap ? `${line.slice(0, cap)}…` : line;
};
const CONTEXT_CAP = 200;
/** A bucket is a plain name that holds nothing a credential shape or a named secret would take out. */
const plainName = (value: unknown, secrets: readonly string[]): value is string => typeof value === "string" && WORD.test(value) && clean(value, secrets) === value;
const num = (value: unknown): number | undefined => {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  if (typeof value === "string" && !/^\d+$/.test(value.trim())) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};
const header = (headers: Record<string, string> | undefined, name: string): string | undefined => {
  if (headers === undefined || headers === null || typeof headers !== "object") return undefined;
  for (const key of Object.keys(headers)) if (key.toLowerCase() === name) return typeof headers[key] === "string" ? headers[key] : undefined;
  return undefined;
};
const iso = (epochSeconds: number | undefined): string | undefined => (epochSeconds === undefined ? undefined : new Date(epochSeconds * 1000).toISOString());

/**
 * Classify what a platform call or a third-party check showed. Returns nothing when it shows no platform failure (a success, or a check's
 * own finding): a finding is that check's verdict, not the platform's failure. `context.asked` and `context.place` are the caller's words;
 * `context.secrets` are values (a grant's token) that must not appear in the message.
 */
export function classifyPlatformFailure(answer: PlatformAnswer, context: { asked: string; place: string; secrets?: readonly string[] }): PlatformFailure | undefined {
  if (typeof context?.asked !== "string" || context.asked.trim() === "" || typeof context?.place !== "string" || context.place.trim() === "") {
    throw new TypeError("classifyPlatformFailure needs what was asked and the place, as non-empty text");
  }
  const secrets = context.secrets ?? [];
  const status = typeof answer?.status === "number" && Number.isInteger(answer.status) && answer.status >= 100 && answer.status <= 599 ? answer.status : undefined;
  const bodyMessage = typeof (answer?.body as { message?: unknown } | null | undefined)?.message === "string" ? (answer.body as { message: string }).message : undefined;
  const first = Array.isArray(answer?.errors) && typeof answer.errors[0] === "object" && answer.errors[0] !== null ? (answer.errors[0] as { type?: unknown; message?: unknown }) : undefined;
  const errorMessage = typeof first?.message === "string" ? first.message : undefined;
  const said = bodyMessage ?? errorMessage ?? (typeof answer?.text === "string" && answer.text.trim() !== "" ? answer.text : undefined);
  const platformMessage = said === undefined ? undefined : clean(said, secrets);
  const base = { asked: clean(context.asked, secrets, CONTEXT_CAP), place: clean(context.place, secrets, CONTEXT_CAP), ...(status === undefined ? {} : { status }), ...(platformMessage === undefined || platformMessage === "" ? {} : { platformMessage }) };
  const make = (kind: FailureKind, basis: FailureBasis, extra: { ambiguous?: true; limit?: PlatformFailure["limit"] } = {}): PlatformFailure =>
    Object.freeze({ kind, basis, ...base, ...(extra.ambiguous ? { ambiguous: true as const } : {}), ...(extra.limit ? { limit: Object.freeze({ ...extra.limit }) } : {}) });

  const retryAfter = num(header(answer?.headers, "retry-after"));
  const remaining = num(header(answer?.headers, "x-ratelimit-remaining"));
  const reset = num(header(answer?.headers, "x-ratelimit-reset"));
  const named = header(answer?.headers, "x-ratelimit-resource");
  const bucket = plainName(named, secrets) ? named : "unknown";
  const limited = (basis: FailureBasis): PlatformFailure => make("rate-limited", basis, {
    limit: { bucket, ...(remaining === undefined ? {} : { remaining }), ...(reset === undefined ? {} : { resetAt: iso(reset) as string }), ...(retryAfter === undefined ? {} : { retryAfterSeconds: retryAfter }) },
  });

  // A GraphQL answer says its failure under status 200: its type names the kind, and no type means it did not say.
  if (first !== undefined && (status === undefined || (status >= 200 && status < 300))) {
    if (first.type === "RATE_LIMITED") return limited("answer");
    return make(first.type === "FORBIDDEN" ? "forbidden" : first.type === "NOT_FOUND" ? "not-found" : "other", "answer");
  }
  if (status !== undefined && status >= 200 && status < 400 && said === undefined) return undefined;
  if (status === undefined && answer?.error !== undefined && answer.error !== null) return make("network", "answer");
  if (status === 429) return limited("answer");
  if (status === 403 && (retryAfter !== undefined || remaining === 0)) return limited("answer");
  if ((status === 403 || status === 429) && said !== undefined && RATE_TEXT.test(said)) return limited("text");
  if (status === 401 || status === 403) return make("forbidden", "answer");
  if (status === 404) return make("not-found", "answer");
  if (status !== undefined && status >= 400) return make("other", "answer");
  // No usable status: only the text of a check that is not an API answer remains.
  if (said === undefined) return undefined;
  if (RATE_TEXT.test(said)) return limited("text");
  const claim = SETTING_TEXT.test(said) ? "setting" : NOT_FOUND_TEXT.test(said) ? "not-found" : undefined;
  if (claim === undefined) return undefined;
  // A text's claim is not believed on its word, and a budget left does not make it so: a secondary limit or another bucket could have said the same.
  const corroboration = answer.corroboration;
  if (corroboration !== undefined && corroboration !== null && corroboration.confirms === claim && corroboration.status === (claim === "setting" ? 200 : 404)) return make(claim, "corroborated");
  // The same bucket exhausted outweighs the claim; another bucket's budget says nothing about this call.
  const budget = answer.budget;
  if (budget !== undefined && budget !== null && typeof budget.remaining === "number" && budget.remaining <= 0 && plainName(budget.bucket, secrets) && budget.bucket === answer.bucket) {
    const resetAt = typeof budget.resetAt === "string" && ISO.test(budget.resetAt) && !Number.isNaN(Date.parse(budget.resetAt)) ? budget.resetAt : undefined;
    return Object.freeze({ kind: "rate-limited" as const, basis: "budget" as const, ...base, limit: Object.freeze({ bucket: budget.bucket, remaining: 0, ...(resetAt === undefined ? {} : { resetAt }) }) });
  }
  return make("other", "text", { ambiguous: true });
}

/** The field an adapter error carries for a classified answer: nothing when the answer showed no failure. */
export const failureOf = (failure: PlatformFailure | undefined): { failure?: PlatformFailure } => (failure === undefined ? {} : { failure });
