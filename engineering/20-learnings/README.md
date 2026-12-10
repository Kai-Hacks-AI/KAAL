# Portfolio learnings

The home of evals that belong to no single package: they compare packages with each other or
measure the portfolio. A package's own rehearsals stay in its own `20-learnings/`.

## Layout

```
engineering/20-learnings/
└── rehearsals/
    └── RH<n>/
        ├── RH<n>.md          marker
        ├── evals.json        optional, the eval definition
        ├── run-spec.json     optional, only where a run is commissioned against a pinned artifact
        └── runs/<YYMMDD-NN>/ one folder per run
```

Nothing in this folder ships.

## Who owns what

- Engineering provides this home and its folder layout.
- GUIDES owns the eval standard: the shape of `evals.json` and what a run records. See the GUIDES package.
- LEARNS owns the kinds of learning (retros, research, rehearsals, reviews). See the LEARNS package.

This README states no eval shape and invents no kind. It points to them.
