/*---
id: TC63
guid: 818ba3c5-5aa9-472d-bf2f-7617257e0c4f
verifies: [83e66c0b-dc32-40b0-a584-7b628c5d4dc0]
---*/
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
// Change Case of CHG19: tests the delta only. It runs and reads no other Case.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const root = new URL('../../../', import.meta.url);
const readme = readFileSync(new URL('README.md', root), 'utf8');
const squash = (text: string) => text.replace(/\s+/g, ' ').replace(/ ?([{}();,:<>|=]) ?/g, '$1').trim();

// Declarations as the build would emit them, from the source, in memory.
const emitted = new Map<string, string>();
const program = ts.createProgram([new URL('13-source/index.ts', root).pathname], {
  module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022,
  strict: true, declaration: true, emitDeclarationOnly: true, rewriteRelativeImportExtensions: true, skipLibCheck: true,
});
const checker = program.getTypeChecker();
program.emit(undefined, (name, text) => {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.ES2022, true);
  for (const statement of file.statements) {
    if (!ts.canHaveModifiers(statement) || !ts.getModifiers(statement)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    const names = ts.isVariableStatement(statement) ? statement.declarationList.declarations.map((d) => d.name.getText(file)) : [(statement as ts.DeclarationStatement).name?.getText(file) ?? ''];
    for (const name of names) if (name) emitted.set(name, squash(statement.getText(file)));
  }
}, undefined, true);

const entry = program.getSourceFile(new URL('13-source/index.ts', root).pathname)!;
const publicNames = checker.getExportsOfModule(checker.getSymbolAtLocation(entry)!).map((s) => s.getName());

test('TC63 verifies GAP2: the README states, for every public export, the declaration the build emits (signature, parameters, return type, public types)', () => {
  assert.ok(publicNames.length > 0, 'the public library exports something');
  const readmeText = squash(readme);
  const undocumented = publicNames.filter((name) => !emitted.has(name) || !readmeText.includes(emitted.get(name)!));
  assert.deepEqual(undocumented, []);
});
