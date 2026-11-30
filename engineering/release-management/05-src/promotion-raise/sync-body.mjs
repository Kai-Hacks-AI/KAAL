// The body of a SYNC raised for a candidate (release/C227): what a reviewer needs to tell integration changes from product changes. Pure.
// It carries the one chapter a SYNC has (`Reason`, no `Records`: see stepOf of final-step.mjs), the marker that makes it idempotent per collector and main, and
// every file whose conflict was resolved with its resolution as a diff against both parents. An unresolved conflict has no body: Git cannot commit one.
const SHA = /^[0-9a-f]{40}$/;
const plain = (text, max) => String(text ?? '').replace(/[^A-Za-z0-9 .,'/*:()_#\n+@-]/g, '').slice(0, max);
export const syncMarker = (collector, main) => `<!-- kaal-dispatch-sync: ${collector}@${main} -->`;
export function syncBody({ collector, main, conflicts = [] }) {
  if (!/^kaal\/[a-z0-9-]+\/[a-z0-9-]+$/.test(String(collector))) return { ok: false, why: 'the collector is not an integration branch' };
  if (!SHA.test(String(main))) return { ok: false, why: 'main is not a commit' };
  if (!Array.isArray(conflicts) || conflicts.some((c) => typeof c?.file !== 'string' || typeof c?.diff !== 'string')) return { ok: false, why: 'a conflict has no file or no resolution' };
  const head = `## Reason\n\n${plain(collector, 120)} takes in main at ${main}, so that its integration is verified against the main that is now.\n\n`;
  const body = conflicts.length === 0
    ? 'No file had a conflict. A merge without a conflict is not a verified integration: `verify Sync` and release/CTL46 still judge the combined state.\n'
    : `Conflicts resolved: ${conflicts.length}. Each resolution is shown as a diff against both parents, so it can be told from the product changes.\n\n${conflicts.map((c) => `### ${plain(c.file, 200)}\n\n\`\`\`diff\n${String(c.diff).replace(/```/g, "'''").slice(0, 4000)}\n\`\`\`\n`).join('\n')}`;
  return { ok: true, body: `${head}${body}\n${syncMarker(collector, main)}\n` };
}
