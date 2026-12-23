// engineering/CHG43: PACKAGES' Confirm library entry, composed with Engineering's one provenance verifier.
//   node confirm-with-verifier.mjs <PACKAGES ship module> <receipt> [Confirm arguments...]
// It is reached only through packages-tool.sh (CHG29), which names the ship module of the tool the checkout holds. It runs that module's own
// `run`, so the result line and the exit code are those of the command line Confirm; only the verifier is added. Without the verifier's
// installed dependencies the verifier still reaches Confirm and throws when used, so HOSTS reads UNKNOWN, never authentic.
import { pathToFileURL } from 'node:url';
import { provenanceVerifier } from './provenance/verifier.mjs';

const [module, receipt, ...args] = process.argv.slice(2);
if (!module || !receipt) { console.error('UNKNOWN: confirm-with-verifier needs the PACKAGES ship module and the receipt'); process.exit(2); }
const { run, confirm } = await import(pathToFileURL(module).href);
process.exitCode = await run(() => confirm(receipt, args, { verifier: provenanceVerifier }));
