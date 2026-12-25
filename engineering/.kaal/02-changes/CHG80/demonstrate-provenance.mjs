// engineering/CHG80: the entry of the controlled, offline provenance demonstration. It runs the two legs (the real pieces, the environment faked) and writes the report.
//   node engineering/.kaal/02-changes/CHG80/demonstrate-provenance.mjs [report-path]    (default: engineering/14-operations/provenance-demonstration.md)
// It reads and runs what is on main, calls no network, signs nothing, refreshes no trust material, stages and publishes nothing. The scenario code is the Change's own fixture
// (gaps/demonstration.fixture.ts beside it): it dies with the Change, and so does this entry. It is kept in the Change's own folder because nothing may remain under engineering/.kaal/wiring (CHG46 GAP2).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// `run` is the demonstration itself: the observed cases, the checked join and the rendered report.
export async function run() {
  const { demonstrate, renderReport } = await import('./gaps/demonstration.fixture.ts');
  const cleanups = [];
  try {
    const { observed, join } = await demonstrate({ after: (fn) => cleanups.push(fn) });
    return { observed, join, report: renderReport(observed, join) };
  } finally {
    for (const fn of cleanups.reverse()) { try { fn(); } catch { /* best effort */ } }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = resolve(process.argv[2] ?? resolve(here, '../../../14-operations/provenance-demonstration.md'));
  const { observed, report } = await run();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, report);
  const bad = observed.filter((x) => x.verdict !== x.expected);
  console.log(`${observed.length} records run (one positive case has two legs), ${bad.length} differ from the expected verdict; report written to ${target}`);
  process.exitCode = bad.length === 0 ? 0 : 1;
}
