// ask: "may I do this, and by which route?". It walks the declarations on the way up from the target, calls the judge
// each one names, and combines the answers into one. It never acts and holds no allowance: a missing declaration,
// judge, record or fact is cannot judge, never allowed. The same answer reaches the agent, the hook and CI;
// only its carrier (`text`, `exit`) differs by surface.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { walk } from "./walk.mjs";

const cannot = (reason, next) => ({ answer: "cannot judge", route: null, routes: [], reason, next });
const held = (reason, next) => ({ answer: "held", route: null, routes: [], reason, next });
const EXIT = { allowed: 0, held: 1, "cannot judge": 2 };

/** One declaration entry's own verdict: { answer, route, reason, next } with the entry's declared routes. */
async function judged(entry, dir, facts) {
  if (!entry.judge?.module) return { ...cannot(`the ${entry.action} guard in ${dir} names no judge`, "name a judge module in its guard.json"), declared: entry.routes };
  const module = join(dir, entry.judge.module);
  if (!existsSync(module)) return { ...cannot(`the judge ${entry.judge.module} in ${dir} does not exist`, "restore the judge or fix the path in guard.json"), declared: entry.routes };
  const records = {};
  for (const name of entry.records ?? []) {
    const file = join(dir, name);
    if (!existsSync(file)) return { ...cannot(`the record ${name} that ${dir}/guard.json references does not exist`, "restore the record or remove the reference"), declared: entry.routes };
    try {
      records[name] = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      return { ...cannot(`the record ${name} that ${dir}/guard.json references cannot be read: ${e.message}`, "fix or restore the record, then ask again"), declared: entry.routes };
    }
  }
  let verdict;
  try {
    verdict = (await import(pathToFileURL(module).href)).judge(facts, entry.records ? records : {});
  } catch (e) {
    return { ...cannot(`the judge ${entry.judge.module} failed: ${e.message}`, "fix the judge, then ask again"), declared: entry.routes };
  }
  const reason = verdict.reason ?? "";
  const next = verdict.next ?? "";
  if (verdict.verdict === "PASS") return { answer: "allowed", route: verdict.route ?? null, reason, next, declared: entry.routes };
  if (verdict.verdict === "HELD" || verdict.verdict === "FAIL") return { answer: "held", route: null, reason, next, declared: entry.routes };
  return { ...cannot(reason || `the judge ${entry.judge.module} could not judge`, next || "read every fact the judge needs, then ask again"), declared: entry.routes };
}

/** The strictest of the stack's answers; the routes are the intersection of the declared routes. */
function combine(each) {
  const unable = each.filter((a) => a.answer === "cannot judge");
  if (unable.length) return cannot(unable.map((a) => a.reason).filter(Boolean).join("; "), unable.map((a) => a.next).filter(Boolean).join(" "));
  const holding = each.filter((a) => a.answer === "held");
  if (holding.length) return held(holding.map((a) => a.reason).filter(Boolean).join("; "), holding.map((a) => a.next).filter(Boolean).join(" "));
  // Fail closed: an allowed answer needs a usable permitted route, so every declaration must say which routes it permits.
  if (each.some((a) => !Array.isArray(a.declared))) {
    return cannot("a declaration permits no route list, so no route can be allowed", "declare the permitted routes in the guard entry (\"routes\": [...]), then ask again");
  }
  const declared = each.map((a) => a.declared);
  const routes = declared.reduce((common, r) => common.filter((x) => r.includes(x)));
  if (routes.length === 0) {
    return held("no route is permitted by every declaration", `the declarations permit ${declared.map((r) => `[${r.join(", ")}]`).join(" and ")}, which have no route in common: change the action, or ask the owner of the parent declaration`);
  }
  const named = [...new Set(each.map((a) => a.route).filter(Boolean))];
  const route = named.length === 1 ? named[0] : named.length === 0 ? (routes[0] ?? null) : undefined;
  if (route === undefined || route === null || !routes.includes(route)) {
    return held(`the judges' routes (${named.join(", ")}) are not one route permitted by every declaration`, `use one of: ${routes.join(", ") || "no permitted route"}`);
  }
  return { answer: "allowed", route, routes, reason: "", next: "" };
}

/** The text a surface carries. CI answers loud: an error annotation with what was refused, why and what to do next. */
function carry(result, surface) {
  if (surface === undefined) return result;
  const line = result.answer === "allowed" ? `allowed: route ${result.route ?? "none named"}` : `${result.answer}: ${result.reason}${result.next ? ` Next: ${result.next}` : ""}`;
  const escaped = line.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
  const text = surface === "ci" && result.answer !== "allowed" ? `::error title=Guard ${result.answer}::${escaped}\n${line}` : line;
  return { ...result, text, exit: EXIT[result.answer] };
}

/** Asks Guard: { root, action, target, facts, surface } to { answer, route, routes, reason, next }, and with a surface (agent, hook or ci) the carrier fields text and exit too. */
export async function ask({ root, action, target, facts, surface }) {
  const top = resolve(root);
  let stack;
  try {
    stack = walk(top, target).declarations;
  } catch (e) {
    return carry(cannot(`a guard.json cannot be read: ${e.message}`, "fix the guard.json, then ask again"), surface);
  }
  const entries = stack.flatMap((d) => d.guards.filter((g) => g.action === action).map((g) => ({ entry: g, dir: d.dir })));
  if (entries.length === 0) return carry(cannot(`no guard.json on the way up from ${target ?? "the root"} declares ${action}`, "declare the action in the folder's guard.json, or ask the owner"), surface);
  if (facts?.complete !== true) return carry(cannot("the facts are incomplete: something could not be read", "read every fact the judge needs and pass complete: true"), surface);
  const each = [];
  for (const { entry, dir } of entries) each.push(await judged(entry, dir, facts));
  return carry(combine(each), surface);
}

/** The command line: `ask <action> <target> [--facts <file>] [--surface agent|hook|ci]`. Prints the answer text and its JSON, and exits 0 allowed, 1 held, 2 cannot judge. */
export async function main(args, root) {
  const [action, target, ...rest] = args;
  const option = (name) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined);
  let facts;
  try {
    facts = option("--facts") ? JSON.parse(readFileSync(option("--facts"), "utf8")) : undefined;
  } catch (e) {
    facts = null;
  }
  const result = facts === null
    ? carry(cannot("the facts file cannot be read", "pass --facts <file> with the facts as JSON, complete: true only if you read every fact"), option("--surface") ?? "agent")
    : await ask({ root, action, target, facts, surface: option("--surface") ?? "agent" });
  console.log(result.text);
  console.log(JSON.stringify({ ...result, text: undefined, exit: undefined }));
  return result.exit;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(await main(process.argv.slice(2), process.cwd()));
