// Where the scripts of a Skill sit (engineering/F274). Pure: it reads a list of { path, shebang } and nothing else, so it reads no file and runs no command.
// `path` is relative to the Skill's `scripts/` folder and `shebang` says whether the file starts with `#!`. The shebang is the mandatory marker of an
// executable by convention; it is what makes the rule checkable, not an inherent difference between executable code and a library.
// An executable sits directly in `scripts/`, a library in `scripts/lib/`. Findings: `<path>:library-outside-lib`, `<path>:executable-in-lib`, `<path>:outside-layout`.
// A listing that cannot be read is UNKNOWN, never a pass. A compatibility shim keeps its old path until its callers migrate; its owner accepts the finding in a baseline.
export function judgeScriptsLayout(files) {
  if (!Array.isArray(files) || !files.every((f) => f && typeof f.path === 'string' && f.path && typeof f.shebang === 'boolean')) return { verdict: 'UNKNOWN', findings: [] };
  const findings = [];
  for (const { path, shebang } of files) {
    const parts = path.split('/');
    if (parts.length === 1) { if (!shebang) findings.push(`${path}:library-outside-lib`); }
    else if (parts.length === 2 && parts[0] === 'lib') { if (shebang) findings.push(`${path}:executable-in-lib`); }
    else findings.push(`${path}:outside-layout`);
  }
  findings.sort();
  return { verdict: findings.length ? 'FAIL' : 'PASS', findings };
}
