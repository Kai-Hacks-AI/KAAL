/*---
id: TC771
guid: d5aee8ef-e63b-4a6d-808f-dea25a8487d6
verifies: [a561eeef-b8df-44d4-ab24-d92e978e2176]
---*/
// Change Case of CHG75: it dies with the Change. It reads the if: of each lane job of the source kaal-hosts.yml and evaluates it for each value of the flag, with the three GitHub functions it uses (contains, format, ==, ||).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const text = readFileSync(new URL("../../../../13-source/github/workflows/kaal-hosts.yml", import.meta.url).pathname, "utf8");

const jobOf = (name: string): string => {
  const i = text.indexOf("    name: " + name + "\n"); assert.ok(i >= 0, "the job " + name + " exists");
  const start = text.lastIndexOf("\n  ", i - 1); const next = text.slice(i).search(/\n  [a-z][A-Za-z0-9_-]*:\n/);
  return text.slice(start, next < 0 ? undefined : i + next);
};
const runs = (job: string, flag: string | undefined): boolean => {
  const m = job.match(/^    if: \$\{\{ (.*) \}\}$/m); assert.ok(m, "the lane job has an if: expression");
  const contains = (a: string, b: string) => String(a).toLowerCase().includes(String(b).toLowerCase());
  const format = (f: string, ...a: string[]) => f.replace(/\{(\d)\}/g, (_x, n) => a[Number(n)]);
  const expr = m[1].replace(/vars\.KAAL_HOSTS_LANES/g, "LANES").replace(/ == /g, " === ");
  return Boolean(new Function("contains", "format", "LANES", "return (" + expr + ");")(contains, format, flag ?? ""));
};

test("GAP2: the flag KAAL_HOSTS_LANES alone decides which lane runs", () => {
  const proto = jobOf("verify hosts (proto)"), latest = jobOf("verify hosts (latest)");
  assert.match(proto, /KAAL_HOSTS_LANES/); assert.match(latest, /KAAL_HOSTS_LANES/);
  const table: Array<[string | undefined, boolean, boolean]> = [[undefined, true, false], ["", true, false], ["proto", true, false], ["proto,latest", true, true], ["latest", false, true], ["next", false, false]];
  for (const [flag, p, l] of table) { assert.equal(runs(proto, flag), p, "proto for " + JSON.stringify(flag)); assert.equal(runs(latest, flag), l, "latest for " + JSON.stringify(flag)); }
  assert.doesNotMatch(proto + latest, /github\.event|continue-on-error|\|\| *true/, "no lane is decided or masked by anything but the flag");
});
