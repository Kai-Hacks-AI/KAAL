// Shared reading helpers for the Cases of architecture/F32. They read A230's files; nothing here judges.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const DIR = fileURLToPath(new URL("../../../../packages/kaal-controls/03-architecture/A230-aid-apps/", import.meta.url));
export const TOL = 0.5;
export const near = (assert, a, b, m) => assert.ok(Math.abs(a - b) <= TOL, `${m}: ${a} vs ${b}`);
export function svg() { const p = DIR + "apps-and-roles.svg"; if (!existsSync(p)) throw new Error("controls/A230 diagram does not exist"); return readFileSync(p, "utf8"); }
export function rects(s) { return [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="(#[0-9a-f]{6})" stroke="(#[0-9a-f]{6})"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], fill: m[5], stroke: m[6] })); }
export function texts(s) { return [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-family="([^"]*)"[^>]*fill="(#[0-9a-f]{6})">([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], font: m[3], fill: m[4], s: m[5] })); }
export function lines(s) { return [...s.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)" stroke="(#[0-9a-f]{6})"([^>]*)\/>/g)].map((m) => ({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4], stroke: m[5], dashed: /stroke-dasharray/.test(m[6]) })); }
// The box that holds a text's anchor point (the smallest one).
export function boxOf(assert, rs, t) { const hit = rs.filter((r) => t.x > r.x && t.x < r.x + r.w && t.y > r.y && t.y < r.y + r.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]; assert.ok(hit, `no box holds ${t.s}`); return hit; }
export function layout(assert) {
  const s = svg(), rs = rects(s), ts = texts(s), ls = lines(s);
  const by = (n) => boxOf(assert, rs, ts.find((x) => x.s === n) ?? assert.fail(`no label ${n}`));
  return { s, rs, ts, ls, by };
}
export function relations(assert) {
  assert.ok(existsSync(DIR + "A230.md"), "controls/A230 does not exist");
  const m = /```json relations\r?\n([\s\S]*?)```/.exec(readFileSync(DIR + "A230.md", "utf8")); assert.ok(m, "no relations block");
  return JSON.parse(m[1]);
}

// The actor diagram (the common contract of an actor): actor-flow.svg.
export const FLOW_APPS = ["actor"];
export function flow(assert, app) {
  const p = DIR + app + "-flow.svg"; if (!existsSync(p)) throw new Error(`controls/A230 ${app} flow diagram does not exist`);
  const s = readFileSync(p, "utf8"), rs = rects(s), ts = texts(s), ls = lines(s);
  const frame = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] }))[0];
  const d = /<path d="M([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+) L([\d.]+) ([\d.]+) Z" fill="(#[0-9a-f]{6})"/.exec(s);
  assert.ok(frame && d, `${app}: a frame and an ALLOW diamond`);
  const diamond = { cx: +d[1], cy: +d[4], r: +d[3] - +d[1], fill: d[9] };
  const box = (name) => boxOf(assert, rs, ts.find((x) => x.s === name) ?? assert.fail(`${app}: no label ${name}`));
  return { s, rs, ts, ls, frame, diamond, box };
}
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

// The families diagram: strategy-families.svg.
export function families(assert) {
  const p = DIR + "strategy-families.svg"; if (!existsSync(p)) throw new Error("controls/A230 strategy-families diagram does not exist");
  const s = readFileSync(p, "utf8"), rs = rects(s), ts = texts(s), ls = lines(s);
  const by = (n) => boxOf(assert, rs, ts.find((x) => x.s === n) ?? assert.fail(`no label ${n}`));
  return { s, rs, ts, ls, by };
}
