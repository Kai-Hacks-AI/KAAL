# C281 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C281 in the collector. The Change's `planned-red.json` is empty, as the ACT requires. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The failure named its own fix. Engineering's lane printed `observed {"GREEN":155,"RED":0,"UNKNOWN":3}; held 0` for three Cases that were skipped, and one condition in the runner made the same tree print `held 3`. The scratch run showed that the second edit was needed too (T1890 spawns the runner and inherits the variable), before anything was pushed.

## Learned

A PLAN that carries planned REDs cannot pass the lane until the lane can observe them, so the first such PLAN has to bring its DO with it; the Owner chose that once, for this Change, and the CPO approved it. Holding a Case from a plain run and running it under Testing are two behaviours of one runner, and each needs its own Case: T2071 holds both and T1890 now holds the first without the variable. A promotion of a collector is not a merge into the collector: the PLANs that waited on this gate had to wait for the promotion, not for the PR.

## Lacked

No second reading of `KAAL_TESTING_CASE` as a placement signal beyond what the runner sets: the CPO asked the CTO to verify it, and this Change does not claim it is the only way a path could skip a held Case. No Case yet proves it against a Testing run of a package other than this one.

## Longed For

C264 and the shim-callers PLAN passing Engineering on main, with their held Cases shown RED, and the CTO's verdict on the signal.
