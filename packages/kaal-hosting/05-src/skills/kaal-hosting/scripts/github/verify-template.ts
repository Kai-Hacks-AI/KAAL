import { renderTemplate, templateName, validateDeclaration, type Declaration } from "./templates.js";

export type TemplateFinding =
  | { kind: "differs"; name: string; file: string; type: string; line: number }
  | { kind: "unpaired"; name: string; file: string; problem: "missing" | "undeclared" };
export interface TemplateVerdict { verdict: "PASS" | "FAIL" | "UNKNOWN"; findings: readonly TemplateFinding[]; message: string }

const done = (verdict: TemplateVerdict["verdict"], findings: TemplateFinding[], message: string): TemplateVerdict =>
  Object.freeze({ verdict, findings: Object.freeze(findings.map((f) => Object.freeze(f))), message });
const unknown = (cause: string) => done("UNKNOWN", [], `verify Template could not judge: ${cause}`);
const byFile = (a: { file: string; name: string }, b: { file: string; name: string }) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

export function verifyTemplate(facts: unknown): TemplateVerdict {
  if (typeof facts !== "object" || facts === null) return unknown("no facts were given (declarations and templates)");
  const { declarations, templates } = facts as { declarations?: unknown; templates?: unknown };
  if (!Array.isArray(declarations)) return unknown("the declarations are not a list");
  if (typeof templates !== "object" || templates === null || Array.isArray(templates)) return unknown("the templates are not an object of file name to text");
  const wanted = new Map<string, Declaration>();
  for (const x of declarations) {
    let d: Declaration;
    try { d = validateDeclaration(x); } catch (e) { return unknown(`a declaration is not valid: ${(e as Error).message}`); }
    if (wanted.has(templateName(d.type))) return unknown(`the type ${d.type} is declared twice`);
    wanted.set(templateName(d.type), d);
  }
  const present = new Map<string, string>();
  for (const [file, text] of Object.entries(templates)) {
    if (file.includes("/") || !file.endsWith(".md")) continue;
    if (typeof text !== "string") return unknown(`the template ${file} is not text`);
    present.set(file, text);
  }
  const findings: TemplateFinding[] = [];
  let unpaired = 0;
  let paired = 0;
  for (const [file, d] of wanted) {
    const text = present.get(file);
    if (text === undefined) { unpaired++; findings.push({ kind: "unpaired", name: `unpaired:missing:${file}`, file, problem: "missing" }); continue; }
    paired++;
    const expected = renderTemplate(d);
    if (text === expected) continue;
    const a = text.split("\n"), b = expected.split("\n");
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    findings.push({ kind: "differs", name: `differs:${file}`, file, type: d.type, line: i + 1 });
  }
  for (const file of present.keys()) if (!wanted.has(file)) { unpaired++; findings.push({ kind: "unpaired", name: `unpaired:undeclared:${file}`, file, problem: "undeclared" }); }
  findings.sort(byFile);
  if (paired === 0) return done("UNKNOWN", findings, "verify Template found no template with a declaration, so nothing could be compared; the unpaired items stay listed");
  if (findings.length === 0) return done("PASS", [], "every template that has a declaration is its render, and none is unpaired");
  const parts = [`${findings.length - unpaired} differ from the render of their declaration`, `${unpaired} unpaired`];
  return done("FAIL", findings, `${findings.length} finding${findings.length === 1 ? "" : "s"}: ${parts.join(", ")}`);
}
