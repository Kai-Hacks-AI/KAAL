// Case architecture/T2110 tests: architecture/F32
import assert from "node:assert/strict";
import { families, relations, near } from "./lib.mjs";
export const id = 'architecture/T2110';
export const tests = ['architecture/F32'];
export const title = 'the families diagram explains Judge versus Actor by itself: left to right Evidence, a JUDGE frame stacking the Judge strategies of the record (captioned READS, CHANGES NOTHING), a Brick Verdict of PASS, FAIL, UNKNOWN, an ACTOR frame stacking the Actor strategies of the record (captioned CHANGES THE WORLD, ONLY ON PASS), and Effect, with a HAPTIC band below spanning both frames, joined by four left-to-right arrows, with no Hosting and no Consumer';
export function run() {
  const r = relations(assert).family, { s, rs, ts, ls, by } = families(assert);
  const cap = (x) => x.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  const nm = (k) => (r.actor.includes(k) ? cap(k) + " Work" : cap(k));
  const frames = [...s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none"/g)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4] })).sort((a, b) => a.x - b.x);
  assert.equal(frames.length, 2, "a JUDGE frame and an ACTOR frame");
  const [jf, af] = frames, label = (n) => ts.find((x) => x.s === n) ?? assert.fail(`no label ${n}`);
  const inside = (b, f) => b.x > f.x && b.x + b.w < f.x + f.w && b.y > f.y && b.y + b.h < f.y + f.h;
  const stacks = [[r.judge, jf, "JUDGE", ["READS", "CHANGES NOTHING"]], [r.actor, af, "ACTOR", ["CHANGES THE WORLD", "ONLY ON PASS"]]].map(([names, f, lab, cap2]) => {
    const bs = names.map((n) => by(nm(n)));
    for (const b of bs) { near(assert, b.x, bs[0].x, "one column"); near(assert, b.w, bs[0].w, "equal"); assert.ok(inside(b, f), "inside its frame"); }
    for (let i = 1; i < bs.length; i++) assert.ok(bs[i].y > bs[i - 1].y + bs[i - 1].h, "in the record's order, top to bottom");
    const l = label(lab); near(assert, l.x, f.x + f.w / 2, "label centred"); assert.ok(l.y > f.y && l.y < bs[0].y, "the frame label sits above its strategies");
    for (const c of cap2) { const t = label(c); assert.ok(t.y > bs.at(-1).y + bs.at(-1).h && t.y < f.y + f.h, "the caption sits below the strategies, inside the frame"); }
    return bs;
  });
  const ev = by("Evidence"), vd = by("Verdict"), ef = by("Effect");
  assert.ok(ev.x + ev.w < jf.x && jf.x + jf.w < vd.x && vd.x + vd.w < af.x && af.x + af.w < ef.x, "Evidence, JUDGE, Verdict, ACTOR, Effect from left to right");
  assert.ok(vd.fill === "#8d3a2c" && rs.filter((x) => x.fill === "#8d3a2c").length === 1, "only the Verdict is Brick");
  assert.deepEqual(ts.map((x) => x.s).sort(), [...r.judge, ...r.actor].map(nm).concat(["Evidence", "Effect", "Verdict", "PASS · FAIL · UNKNOWN", "JUDGE", "ACTOR", "HAPTIC", "WHO CAN JUDGE OR ACT", "READS", "CHANGES NOTHING", "CHANGES THE WORLD", "ONLY ON PASS"]).sort(), "no other label (no Hosting, no Consumer)");
  assert.equal(rs.length, 4 + r.judge.length + r.actor.length, "boxes: Evidence, Verdict, Effect, the HAPTIC band and one per strategy");
  const hb = by("HAPTIC"); assert.ok(hb.x <= jf.x + 0.5 && hb.x + hb.w >= af.x + af.w - 0.5 && hb.y > jf.y + jf.h && hb.y > af.y + af.h, "the HAPTIC band lies below and spans both frames"); near(assert, label("WHO CAN JUDGE OR ACT").x, label("HAPTIC").x, "centred");
  const ends = [[ev.x + ev.w, jf.x], [jf.x + jf.w, vd.x], [vd.x + vd.w, af.x], [af.x + af.w, ef.x]];
  assert.equal(ls.length, 4); assert.ok(ls.every((l) => !l.dashed && l.y1 === l.y2 && l.x2 > l.x1), "four plain arrows, left to right");
  for (const [a, b] of ends) assert.ok(ls.some((l) => Math.abs(l.x1 - a) <= 0.5 && Math.abs(l.x2 - b) <= 0.5), "each stage feeds the next");
}
