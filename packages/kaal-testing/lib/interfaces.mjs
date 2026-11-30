// Declared interfaces of Testing: static plain data. It names no consumer and decides nothing.
const DATA = {
  schema: 'kaal-testing/interfaces@1',
  interfaces: [
    { id: 'run-report', schema: 'kaal-testing/run-report@1', via: { exports: ['kaal-testing/run#runCases'], commands: ['kaal-testing run'] },
      guarantees: ['One entry for each leaf test, with its observed result GREEN, RED or UNKNOWN.', 'An incomplete run says so in execution.complete and names its problems.'],
      never: ['Testing never says whether a result is acceptable.'], facts: [] },
    { id: 'expectations', schema: 'kaal-testing/expectations@1', via: { exports: ['kaal-testing/expectations#compareExpectations'], commands: ['kaal-testing run'] },
      guarantees: ['Each registered id is held, notHolding, unconfirmed or absent, and a RED nobody listed is unexpected.'],
      never: ['Testing never says what a stale or unexpected entry is worth.'], facts: [] },
    { id: 'observation', schema: 'kaal-testing/observation@1', via: { exports: ['kaal-testing/observation#observeAt', 'kaal-testing/observation#assembleObservation'], commands: ['kaal-testing observe', 'kaal-testing observe-at'] },
      guarantees: ['Each Case is GREEN, RED or UNKNOWN, and UNKNOWN is never read as GREEN.', 'The record names the identity it is of, the identity it was asked about, the run, its producer and whether the run was complete and intact.', 'Each Case has a fingerprint of its file, of its assertions and a count of them.'],
      never: ['Testing never says that a Case was weakened, only that a fingerprint differs.', 'The assertions fingerprint reads the Case file only, so an assertion made in a helper file does not move it.'],
      facts: ['evidence.revision', 'evidence.expectedRevision', 'evidence.runId', 'evidence.producedBy', 'evidence.execution.complete'] },
    { id: 'identity', schema: null, via: { exports: ['kaal-testing/identity#checkIdentity'], commands: [] },
      guarantees: ['Two identities are equal when the strings are equal, and a missing or blank identity is a finding.'],
      never: ['Testing never interprets an identity or reads a source to find one.'], facts: [] },
    { id: 'exit', schema: null, via: { exports: [], commands: ['kaal-testing run', 'kaal-testing observe', 'kaal-testing observe-at', 'kaal-testing mutate'] },
      guarantees: ['kaal-testing run exits 0 when every test is GREEN and the execution is complete, 1 when a test is RED, 3 when nothing is RED but the run cannot be judged (an UNKNOWN test or an incomplete execution, such as a file that was stopped or had no test), and 2 for invalid input; the report is on standard output before every exit but 2.', 'observe and observe-at exit 0 whenever they wrote their record and 2 for invalid input; mutate exits 1 only with --strict.'],
      never: ['No exit code says whether a result is acceptable: it reports the outcome of this run only.'], facts: [] },
  ],
};
export function interfaces() { return JSON.parse(JSON.stringify(DATA)); }
