// engineering/F258: a lane's run becomes `{ complete, observed }` for the red ratchet.
// Pure. It accepts a runner's report (execution.complete, tests[{ id, actual }]) or an already runner-neutral
// observation, so any test runner works and kaal-testing only enriches it. A Case that did not run to its
// assertion is UNKNOWN; an incomplete run is not complete.
const STATES = new Set(['RED', 'GREEN', 'UNKNOWN']);
const neutral = (x) => x && typeof x === 'object' && typeof x.complete === 'boolean' && Array.isArray(x.observed);

export function observe(report) {
  if (neutral(report)) return report.platform === undefined ? { complete: report.complete, observed: report.observed } : { complete: report.complete, observed: report.observed, platform: report.platform };
  const tests = report?.tests;
  if (!Array.isArray(tests)) return { complete: false, observed: [] };
  return {
    complete: report?.execution?.complete === true,
    observed: tests.map((t) => ({ id: t.id, state: STATES.has(t.actual) ? t.actual : 'UNKNOWN' })),
  };
}
