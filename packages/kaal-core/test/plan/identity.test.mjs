// core/C164 planned outer tests: identity and numbering. Immutable to DO and CHECK.
// Each title names the contracts it checks (plan/identity/*.md). They use
// kaal-core's public interface only, and give registrations as their frontmatter
// content. The kinds, prefixes and technical identities here are fixtures: Core
// prescribes none.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

/** `kaal-core/registration`, or the reason the tests are blocked before any behavioural assertion. */
async function registration() {
  try {
    return await import("kaal-core/registration");
  } catch (e) {
    assert.fail(`blocked before behavioural assertion: kaal-core exports no ./registration (${e.code ?? e.message})`);
  }
}

/** An assembly that offers `nextID` and `checkID`, or the reason the test is blocked before any behavioural assertion. */
async function assembly(registrations) {
  const { assemble } = await registration();
  assert.equal(typeof assemble, "function", "blocked before behavioural assertion: kaal-core/registration exports no assemble");
  const a = assemble(registrations);
  if (typeof a.nextID !== "function" || typeof a.checkID !== "function") assert.fail("blocked before behavioural assertion: an assembly offers no nextID and checkID");
  return a;
}

const reg = (holder, scope, kinds = {}, instances = []) => ({ holder, scope, kinds, instances });
const inst = (id, kind, guid, ...traces) => ({ id, kind, guid, traces });
const kind = (scope, name) => ({ scope, kind: name });
const C = kind("change", "C");
const T = kind("testing", "T");

/** The two kind owners: Change numbers its Changes `C…`, Testing its Cases `T…`. */
const OWNERS = [reg("kaal-change", "change", { C: { traces: "any", numbered: "C" } }), reg("kaal-testing", "testing", { T: { traces: "any", numbered: "T" } })];
const claim = (guid, namespace, id, k) => ({ guid, namespace, id, kind: k });
const text = (x) => JSON.stringify(x);
const rules = (a) => a.findings.map((f) => f.rule);

describe("Identity and numbering (core/C164)", () => {
  it("core/T134 [core/F125, core/F128, core/A66, core/A67]: a kind with numbered and instances whose ids follow it assemble with no finding, and nextID proposes one more than the highest held, the prefix and 1 when none is held, never fills a gap, and gives the same proposal to two callers", async () => {
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [inst("C150", C, "g1"), inst("C162", C, "g2"), inst("C9", C, "g3")]), reg("kaal-release", "release", {}, [inst("T1", T, "g4"), inst("T3", T, "g5")])]);
    assert.deepEqual(a.findings, [], "ids that follow the numbering are no finding");
    assert.deepEqual(a.nextID("core", C), { id: "C163" }, "one more than the highest, whatever order they are held in");
    assert.deepEqual(a.nextID("core", C), a.nextID("core", C), "a proposal reserves nothing: the same claims give the same answer");
    assert.deepEqual(a.nextID("release", T), { id: "T4" }, "the gap at T2 is not filled");
    const none = await assembly([...OWNERS, reg("kaal-empty", "empty")]);
    assert.deepEqual(none.nextID("empty", C), { id: "C1" }, "a claimed namespace that holds none starts at 1");
  });

  it("core/T135 [core/F126, core/F127, core/F128, core/A67]: the same identifier in two namespaces is two things with no finding, nextID answers each namespace on its own, and checkID on a claim of another guid for a held identifier names the holder as id-taken", async () => {
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [inst("T128", T, "g-core")]), reg("kaal-release", "release", {}, [inst("T128", T, "g-rel"), inst("T200", T, "g-rel2")])]);
    assert.deepEqual(a.findings, [], "T128 in core and in release is no collision");
    assert.deepEqual(a.nextID("core", T), { id: "T129" });
    assert.deepEqual(a.nextID("release", T), { id: "T201" });
    const taken = a.checkID(claim("g-other", "core", "T128", T));
    assert.equal(taken.ok, false);
    assert.ok(taken.findings.some((f) => f.rule === "id-taken" && text(f).includes("g-core")), "the finding names the technical identity that holds it");
    assert.deepEqual(a.checkID(claim("g-other", "core", "T129", T)), { ok: true }, "a free identifier is accepted");
  });

  it("core/T136 [core/F127, core/F128, core/N33, core/A67]: checkID returns unnumbered-id for an identifier that is not the prefix and a positive decimal without a leading zero and unclaimed-namespace for a namespace nobody claims, and nextID returns null with a reason where the namespace holds an unnumbered identifier, is unclaimed, or the kind is undefined or not numbered", async () => {
    const a = await assembly([...OWNERS, reg("kaal-opaque", "opaque", { Free: { traces: "any" } }, [inst("whatever", kind("opaque", "Free"), "g-free")]), reg("kaal-core", "core", {}, [inst("C1", C, "g1")])]);
    for (const bad of ["C07", "C0", "C-1", "X5", "C1a", "C"]) {
      const v = a.checkID(claim("g-new", "core", bad, C));
      assert.equal(v.ok, false, `${bad} is refused`);
      assert.ok(v.findings.some((f) => f.rule === "unnumbered-id"), `${bad} is unnumbered-id`);
    }
    const lost = a.checkID(claim("g-new", "nowhere", "C1", C));
    assert.ok(lost.ok === false && lost.findings.some((f) => f.rule === "unclaimed-namespace"));
    for (const [ns, k] of [["nowhere", C], ["core", kind("change", "Missing")], ["opaque", kind("opaque", "Free")]]) {
      const next = a.nextID(ns, k);
      assert.equal(next.id, null, `${ns} ${k.kind} is unknown, not "the first number is free"`);
      assert.ok(typeof next.reason === "string" && next.reason.length > 0);
    }
    const dirty = await assembly([...OWNERS, reg("kaal-core", "core", {}, [inst("C1", C, "g1"), inst("C07", C, "g2")])]);
    assert.ok(rules(dirty).includes("unnumbered-id"), "an unreadable identifier already held is a finding, never skipped");
    assert.equal(dirty.nextID("core", C).id, null, "and the finder refuses to answer past it");
  });

  it("core/T137 [core/F127, core/F129, core/N33, core/A67]: a renumbering, the same guid with another identifier, is judged as a proposal and is no finding by itself, and two proposals that take one identifier with different guids each fail against a union holding the other, whatever the order the claims were given in", async () => {
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [inst("C1", C, "g1")])]);
    assert.deepEqual(a.checkID(claim("g1", "core", "C7", C)), { ok: true }, "the same technical identity under another identifier is a renumbering");
    assert.deepEqual(a.checkID(claim("g1", "core", "C1", C)), { ok: true }, "and its own current claim is no clash with itself");
    const entryA = reg("kaal-core", "core", {}, [inst("C9", C, "gA")]);
    const entryB = reg("kaal-core", "core", {}, [inst("C9", C, "gB")]);
    const forward = await assembly([...OWNERS, entryA, entryB]);
    const backward = await assembly([entryB, entryA, ...[...OWNERS].reverse()]);
    for (const u of [forward, backward]) {
      const clash = u.findings.filter((f) => text(f).includes("gA") && text(f).includes("gB"));
      assert.ok(clash.length > 0, "the verdict on the union names both technical identities");
    }
    assert.deepEqual(forward.findings.map(text).sort(), backward.findings.map(text).sort(), "the verdict does not depend on the order of the claims");
    const heldByA = await assembly([...OWNERS, entryA]);
    const lateB = heldByA.checkID(claim("gB", "core", "C9", C));
    assert.ok(lateB.ok === false && lateB.findings.some((f) => f.rule === "id-taken" && text(f).includes("gA")), "the proposal judged second fails");
  });

  it("core/T138 [core/F126, core/A66]: one guid stated by two instances is a guid-claimed-twice finding naming both", async () => {
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [inst("C1", C, "g-copied")]), reg("kaal-release", "release", {}, [inst("C1", C, "g-copied")])]);
    const found = a.findings.filter((f) => f.rule === "guid-claimed-twice");
    assert.equal(found.length, 1);
    assert.ok(text(found[0]).includes("core") && text(found[0]).includes("release"), "it names both claims");
  });

  it("core/T139 [core/F130, core/A68]: a trace that states a guid still resolves after its target is renumbered, and a trace that states a namespace and an identifier that the renumbering did not record as a former identifier is unresolved after it, with nothing guessed (an identifier recorded in formerIds resolves, see core/T2158)", async () => {
    const fixtures = (id) => [
      ...OWNERS,
      reg("kaal-core", "core", {}, [
        inst(id, C, "g-change"),
        inst("T1", T, "g-by-guid", { guid: "g-change" }),
        inst("T2", T, "g-by-id", { scope: "core", id: "C1" }),
      ]),
    ];
    const before = await assembly(fixtures("C1"));
    assert.deepEqual(before.findings, [], "both traces resolve while the target is C1");
    const after = await assembly(fixtures("C7"));
    const unresolved = after.findings.filter((f) => String(f.rule).startsWith("unresolved"));
    assert.equal(unresolved.length, 1, "exactly one trace no longer resolves");
    assert.equal(unresolved[0].source.id, "T2", "the one that stated the old identifier");
  });

  it("core/T140 [core/F131, core/A68]: an instance with no guid is reported as unadopted and is no finding, and adoptGuid gives the same guid on every call, the pinned UUID version 5 values for the fixed namespace, and a different one for every other pair of namespace and identifier, and refuses an empty namespace and one that contains a slash", async () => {
    const mod = await registration();
    if (typeof mod.adoptGuid !== "function") assert.fail("blocked before behavioural assertion: kaal-core/registration exports no adoptGuid");
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [{ id: "C150", kind: C }, inst("C151", C, "g-adopted")])]);
    assert.deepEqual(a.findings, [], "an unadopted instance is judged as it is today and is no finding");
    assert.ok(a.unadopted.some((x) => x.scope === "core" && x.id === "C150"), "it is reported as unadopted");
    assert.ok(!a.unadopted.some((x) => x.id === "C151"), "an adopted one is not");
    // Name-based UUID version 5 (RFC 9562) of "<namespace>/<id>" under f921a66e-44ed-5bfb-9b19-61545c92442a.
    const PINNED = [
      ["core", "C150", "723c1542-0e29-59b3-8db9-0ec72249dc6a"],
      ["core", "C151", "6c2a3187-a778-522a-aa8f-c7a552e27699"],
      ["release", "C150", "0e0ac5bd-cdf1-55d6-adae-74047657e1c1"],
      ["core", "T1", "213dc298-7bf9-54f9-bceb-084644cbf252"],
    ];
    for (const [ns, id, want] of PINNED) {
      assert.equal(mod.adoptGuid(ns, id), want, `${ns}/${id}`);
      assert.equal(mod.adoptGuid(ns, id), want, "the same input gives the same guid on every call");
    }
    const namespaces = ["core", "release", "change", "testing", "a", "ab"];
    const ids = ["C1", "C11", "T1", "1", "a", "b/c", "C1/", "1C"];
    const seen = new Map();
    for (const ns of namespaces) for (const id of ids) {
      const g = mod.adoptGuid(ns, id);
      assert.ok(!seen.has(g), `${ns}/${id} and ${seen.get(g)} must not give one guid`);
      seen.set(g, `${ns}/${id}`);
    }
    for (const bad of ["", "a/b", "/", "core/"]) assert.throws(() => mod.adoptGuid(bad, "C1"), `namespace "${bad}" is refused`);
  });

  it("core/T141 [core/F132, core/A68]: newGuid gives a UUID version 4, and two calls never give the same one", async () => {
    const mod = await registration();
    if (typeof mod.newGuid !== "function") assert.fail("blocked before behavioural assertion: kaal-core/registration exports no newGuid");
    const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const made = new Set();
    for (let n = 0; n < 200; n++) {
      const g = mod.newGuid();
      assert.match(g, V4);
      made.add(g);
    }
    assert.equal(made.size, 200, "no two calls give the same guid");
  });

  // The CPO asked that identity adoption and renumbering keep references human-readable (PR #2834).
  const instF = (id, k, guid, formerIds, ...traces) => ({ id, kind: k, guid, formerIds, traces });
  const unresolved = (a) => a.findings.filter((f) => String(f.rule).startsWith("unresolved"));

  it("core/T2158 [core/F152, core/A77]: a trace that states a renumbered instance's old identifier still resolves through formerIds, is reported as renumbered with the old and the current identifier and is no unresolved finding, and a trace of an identifier no instance ever held stays unresolved, with nothing guessed", async () => {
    const a = await assembly([
      ...OWNERS,
      reg("kaal-core", "core", {}, [
        instF("C162", C, "g-moved", ["C150"]),
        inst("T1", T, "g-old", { scope: "core", id: "C150" }),
        inst("T2", T, "g-never", { scope: "core", id: "C99" }),
      ]),
    ]);
    const lost = unresolved(a);
    assert.equal(lost.length, 1, "only the trace of an identifier nobody held is unresolved");
    assert.equal(lost[0].source.id, "T2");
    assert.ok(Array.isArray(a.renumbered), "the assembly reports renumbered references");
    assert.ok(a.renumbered.some((r) => text(r).includes("C150") && text(r).includes("C162")), "it names the old and the current identifier");
    assert.ok(!a.findings.some((f) => text(f).includes("C150")), "a renumbered reference is a report, not a finding");
  });

  it("core/T2159 [core/F152, core/N33, core/A77]: a former identifier is held: checkID of a new guid that takes it is id-taken, nextID counts it so it is never proposed again, and two instances that state one former identifier in one namespace are a former-id-ambiguous finding naming both, with the trace staying unresolved", async () => {
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [instF("C5", C, "g-five", ["C9"])])]);
    const taken = a.checkID(claim("g-other", "core", "C9", C));
    assert.ok(taken.ok === false && taken.findings.some((f) => f.rule === "id-taken" && text(f).includes("g-five")), "a former identifier is held by the instance that had it");
    assert.deepEqual(a.nextID("core", C), { id: "C10" }, "the highest number counts the former one");
    const twice = await assembly([
      ...OWNERS,
      reg("kaal-core", "core", {}, [
        instF("C5", C, "g-a", ["C9"]),
        instF("C6", C, "g-b", ["C9"]),
        inst("T1", T, "g-t", { scope: "core", id: "C9" }),
      ]),
    ]);
    const amb = twice.findings.filter((f) => f.rule === "former-id-ambiguous");
    assert.equal(amb.length, 1);
    assert.ok(text(amb[0]).includes("g-a") && text(amb[0]).includes("g-b"), "it names both technical identities");
    assert.equal(unresolved(twice).length, 1, "the trace stays unresolved, nothing guessed");
  });

  it("core/T2160 [core/F153, core/A77]: adopting existing instances with adoptGuid changes no identifier, and every reference by namespace and identifier resolves as before the adoption, with the same findings, only the unadopted report shrinking", async () => {
    const mod = await registration();
    if (typeof mod.adoptGuid !== "function") assert.fail("blocked before behavioural assertion: kaal-core/registration exports no adoptGuid");
    const bare = () => reg("kaal-core", "core", {}, [
      { id: "C150", kind: C },
      { id: "C151", kind: C, traces: [{ scope: "core", id: "C150" }, { scope: "core", id: "C404" }] },
    ]);
    const before = await assembly([...OWNERS, bare()]);
    const adopted = bare();
    for (const i of adopted.instances) i.guid = mod.adoptGuid("core", i.id);
    const after = await assembly([...OWNERS, adopted]);
    assert.deepEqual(after.findings.map(text).sort(), before.findings.map(text).sort(), "the same findings, the same unresolved reference, no new one");
    assert.deepEqual(adopted.instances.map((i) => i.id), ["C150", "C151"], "no identifier changed");
    assert.equal(before.unadopted.length, 2);
    assert.equal(after.unadopted.length, 0, "only the unadopted report shrinks");
  });

  it("core/T2161 [core/F153, core/A77]: resolve and renderID give a person the current identifier beside a former one, as core/C162 (formerly core/C150), the identifier alone for a current one, and null with a reason for one nobody held", async () => {
    const mod = await registration();
    if (typeof mod.renderID !== "function") assert.fail("blocked before behavioural assertion: kaal-core/registration exports no renderID");
    const a = await assembly([...OWNERS, reg("kaal-core", "core", {}, [instF("C162", C, "g-moved", ["C150"]), inst("C163", C, "g-plain")])]);
    assert.equal(typeof a.resolve, "function", "blocked before behavioural assertion: an assembly offers no resolve");
    assert.deepEqual(a.resolve("core", "C150"), { id: "C162", formerly: ["C150"] });
    assert.deepEqual(a.resolve("core", "C162"), { id: "C162", formerly: ["C150"] });
    assert.deepEqual(a.resolve("core", "C163"), { id: "C163", formerly: [] });
    const none = a.resolve("core", "C99");
    assert.ok(none === null || (none.id === null && typeof none.reason === "string" && none.reason.length > 0), "an identifier nobody held is null with a reason");
    assert.equal(mod.renderID("core", a.resolve("core", "C150")), "core/C162 (formerly core/C150)");
    assert.equal(mod.renderID("core", a.resolve("core", "C163")), "core/C163");
  });

  it("core/T2216 [core/F152, core/F153, core/A77]: a current identifier that another instance states as a former identifier is a current-id-collides-former finding naming both technical identities, a trace of that namespace and identifier is refused and reaches neither instance, resolve returns null with the reason ambiguous, a trace by guid still reaches each instance, and checkID of a claim that takes a former identifier is id-taken", async () => {
    const a = await assembly([
      ...OWNERS,
      reg("kaal-core", "core", {}, [
        instF("C162", C, "g-moved", ["C150"]),
        inst("C150", C, "g-new-holder"),
        inst("T1", T, "g-ref", { scope: "core", id: "C150" }),
        inst("T2", T, "g-by-guid", { guid: "g-moved" }),
      ]),
    ]);
    const clash = a.findings.filter((f) => f.rule === "current-id-collides-former");
    assert.equal(clash.length, 1, "one finding for the collision");
    assert.ok(text(clash[0]).includes("g-moved") && text(clash[0]).includes("g-new-holder"), "it names both technical identities");
    const lost = unresolved(a);
    assert.equal(lost.length, 1, "the reference by namespace and identifier is refused");
    assert.equal(lost[0].source.id, "T1", "it reaches neither the current holder nor the former one");
    const r = a.resolve("core", "C150");
    assert.equal(r.value ?? r.result ?? null, null, "resolve gives no instance");
    assert.ok(text(r).includes("ambiguous"), "it states the reason ambiguous");
    const b = await assembly([...OWNERS, reg("kaal-core", "core", {}, [instF("C162", C, "g-moved", ["C150"])])]);
    const taken = b.checkID(claim("g-other", "core", "C150", C));
    assert.ok(taken.ok === false && taken.findings.some((f) => f.rule === "id-taken" && text(f).includes("g-moved")));
  });
});
