// Test reporter for skill-rules.test: one JSON line per result. `rule` is true for a failed assertion (a rule violation),
// false for any other failure (the run itself failed). The command turns these lines into the SHARES result.
type Event = { type: string; data: { name?: string; message?: string; details?: { error?: { message?: string; cause?: { code?: string; message?: string } } } } };
export default async function* reporter(source: AsyncIterable<Event>): AsyncGenerator<string> {
  for await (const { type, data } of source) {
    if (type === 'test:pass') yield JSON.stringify({ event: 'pass', name: data.name }) + '\n';
    else if (type === 'test:fail') yield JSON.stringify({ event: 'fail', name: data.name, rule: data.details?.error?.cause?.code === 'ERR_ASSERTION', message: data.details?.error?.cause?.message ?? data.details?.error?.message ?? 'failed' }) + '\n';
    else if (type === 'test:stderr') yield JSON.stringify({ event: 'stderr', message: data.message }) + '\n';
  }
}
