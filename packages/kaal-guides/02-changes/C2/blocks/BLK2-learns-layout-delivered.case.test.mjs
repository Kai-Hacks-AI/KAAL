/*---
id: TC6
guid: 858a612c-c779-42e7-b134-a443c2290bce
verifies: [d87f49db-30b0-436a-89f1-91f64c54192c]
---*/
// Change Case of C2: it dies with the Change. The owner of the need may adopt or replace it.
// It reads the Observer report of the supplier's own Cases, never the supplier's output.
import { test } from 'node:test';
import { assertSupplierObserved } from './support.mjs';

// The guids are the LEARNS Cases TC1 (kinds and places) and TC3 (run pointer) as #3938 declares them.
// The need stays open until LEARNS is on main and both are observed GREEN.
const LEARNS_PLACES_CASE = 'a389acbd-6a8a-49c0-9f1c-d72c31f3fdb0';
const LEARNS_POINTER_CASE = '1c6a8df4-b4f3-4557-aa6e-b934c0f07866';

test('BLK2: LEARNS delivers the rehearsal places and the definition pointer, observed GREEN, succeeded and complete', () => {
  assertSupplierObserved('kaal-learns', LEARNS_PLACES_CASE, 'the learnings places');
  assertSupplierObserved('kaal-learns', LEARNS_POINTER_CASE, 'the run definition pointer');
});
