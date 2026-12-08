// The release blocks of CHG9 (BLK1, BLK4 to BLK15) are UNKNOWN by design until their evidence exists, so the package test would count them as skips.
// A temporary bridge until PLANS defines release blocks (CHG9 Amendment 4): the package, not the workflow, names them, and says so wherever it leaves them out.
export const releaseBlockPattern = '^BLK[0-9]+:';
export const releaseBlockReason = 'release block, judged at promotion through TC23';
