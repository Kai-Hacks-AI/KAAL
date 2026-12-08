// The result every HOSTS operation returns. HOSTS defines it itself and depends on no other KAAL package.
export type Diagnostic = { code: string; message: string };
export type Outcome = 'PASS' | 'FAIL' | 'UNKNOWN';
export type Done = { outcome: Outcome; diagnostics: Diagnostic[]; detail?: unknown };
