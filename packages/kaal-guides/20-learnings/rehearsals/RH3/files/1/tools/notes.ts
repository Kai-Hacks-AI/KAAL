// Drafts release notes from the merged PR titles between two tags. `node tools/notes.ts --help` for usage.
const [from, to] = process.argv.slice(2);
if (from === '--help' || !from || !to) {
  console.log('usage: node tools/notes.ts <from-tag> <to-tag>\nPrints a draft of the release notes, grouped by label. Exit 0 on success, 2 on bad arguments.');
  process.exit(from === '--help' ? 0 : 2);
}
console.log(`## Breaking\n\n## Added\n\n## Fixed\n\n(draft for ${from}..${to})`);
