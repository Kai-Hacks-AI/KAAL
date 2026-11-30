// Case review/T1972 tests: review/F40. The ability is declared and nothing uses it: the judgement of the Approver stays the two answers, approve or abstain.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T1972';
export const tests = ['review/F40'];
export const title = 'with write-contents declared, the judgement of the Approver exports only judgeApproval and makeJudgeApproval, reads from Hosting only factOrigin and grantIdentity, and nothing in it, or in any script of the package, names a write or any operation on contents';
const root = fileURLToPath(new URL('../../', import.meta.url));

export async function run() {
  const declaration = new URL('13-source/github-apps/approver.json', pathToFileURL(root));
  const file = new URL('13-source/scripts/judge-approval.mjs', pathToFileURL(root));
  assert.ok(existsSync(declaration) && existsSync(file), 'missing: the declaration of the Approver or its judgement');
  assert.ok(JSON.parse(readFileSync(declaration, 'utf8')).abilities.includes('write-contents'), 'missing: write-contents in the abilities of the Approver');

  const m = await import(file.href);
  assert.deepEqual(Object.keys(m).sort(), ['judgeApproval', 'makeJudgeApproval'], 'the judgement exports more than its two functions');
  const text = readFileSync(file, 'utf8');
  const names = [...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*'@kaihacksai\/kaal-hosting'/g)].flatMap((x) => x[1].split(',').map((s) => s.trim().split(/\s+as\s+/)[0])).sort();
  assert.deepEqual(names, ['factOrigin', 'grantIdentity'], 'the judgement reads from Hosting more than factOrigin and grantIdentity');
  assert.equal(/write-contents|postReview|createCommit|createBlob|createTree|updateRef|mergePull|dismissReview/.test(text.replace(/\/\/.*$/gm, '')), false, 'the judgement names a write operation');
  // No script of this package writes contents: the Approver holds the permission only so that its approval is recognised.
  const WRITE = /createCommit|createBlob|createTree|updateRef|mergePull|dismissReview|putContents|createOrUpdateFile|pushFiles|deleteFile/;
  const scripts = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== 'node_modules') walk(p); } else if (/\.mjs$/.test(n)) scripts.push(p); } };
  walk(fileURLToPath(new URL('13-source/', pathToFileURL(root))));
  for (const f of scripts) assert.equal(WRITE.test(readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')), false, `${f.slice(root.length)} names an operation that writes contents`);
  const a = m.judgeApproval({ pr: { head: 'a'.repeat(40), base: 'b'.repeat(40) } }, {}, {});
  assert.ok(['approve', 'abstain'].includes(a.decision), 'only approve or abstain is ever answered');
}
