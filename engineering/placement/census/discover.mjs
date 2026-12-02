// Engineering's discovery of workflow names (engineering/F254). The workflow files are the one source of truth: this reads the
// `.github/workflows` of the folder it is given and keeps no record. It returns { items, findings }, or { unknown } when it cannot tell
// (no workflows folder, an unreadable file, a name that is not plain text), which the ratchet verdict reads as UNKNOWN, never a pass.
// The reader and the naming policy are Release's pure library for now; moving them here is a later Change.
import { readWorkflows } from '../../release-management/05-src/workflow-names/lib/read.mjs';
import { workflowNamesFindings } from '../../release-management/05-src/workflow-names/lib/names.mjs';

export function discoverWorkflows(folder) {
  try {
    const items = readWorkflows(folder);
    return { items, findings: workflowNamesFindings(items) };
  } catch (e) {
    return { unknown: e.message };
  }
}
