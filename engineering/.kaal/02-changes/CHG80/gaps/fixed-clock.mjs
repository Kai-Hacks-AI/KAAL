// Fixture of CHG80: it dies with the Change. A preload (`node --import`) that gives every Node process of a Confirm run the same effective verification time,
// so that the run never depends on today's date. The environment is faked (the clock); the verifier, HOSTS and PACKAGES run for real and read this time as their "now".
const at = Date.parse(process.env.KAAL_EFFECTIVE_TIME ?? '');
if (Number.isFinite(at)) {
  const Real = Date;
  globalThis.Date = class extends Real {
    constructor(...args) { if (args.length === 0) super(at); else super(...args); }
    static now() { return at; }
  };
}
