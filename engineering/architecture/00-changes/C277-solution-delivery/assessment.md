# Assessment of existing documentation against the principle

Read: `release/I53`, `release/C95` and `A67`, `packages/kaal-architecture` (classify Skill, C1/C2), the placement masterplan (D1 to D12, sections 1, 3, 8), `engineering-folder-structure-plan`. Nothing was changed.

## Consistent (no action)

- **I53/C95/A67**: "solution defines what is delivered, delivery defines how". This is the same split seen from the delivered side. The principle adds the recursion and the two generations.
- **Masterplan D5**: `.kaal/` N, `engineering/` N+1 plus X. It maps onto Delivery published and prospective. X is prospective Delivery.
- **Masterplan "Moving vs Moved"** (a role in a context, one package can play both) is the recursion in the principle, stated per Change.

## Inconsistencies

1. **Two meanings of "Moved".** The masterplan sets Moved = `packages/` (the product under change) and Moving = deployed N or N+1. The principle sets Moved = Solution Architecture (N and N+1) and Moving = Delivery Architecture (`.kaal`, Engineering). They agree on Moving; Moved needs one reading. Proposed: `packages/` is where the Solution is developed, and the diagram's Solution N/N+1 are its two generations. Question to the CPO.
2. **"Delivery" is used for three things**: Delivery Architecture (this principle), "delivery folders" (`.kaal`, `engineering/`, I53/D5) and Release's Deployment (masterplan D1). The first contains the others. Terms are kept; a glossary line in A105 is proposed.
3. **The classify Skill** (`kaal-architecture`, "Solution = what must exist, Delivery = how it is made available") classifies statements of a consumer's architecture. It is the same pair of words at product level and must not be read as KAAL's overarching principle. A cross-reference is proposed.

## Duplication

The what/how definition is repeated in `I53`, `C95`, `C95/change.md`, `C95/interface.md` and `A67`. A105 becomes the one statement; those records refer to it by id in later Changes owned by Release.

## Missing relationships

- RIGID, the lifecycle, Controls and verification, Promotion and release, Distribution and provisioning and Human and agent interaction have no link to the principle. A105 lists them as elaborated separately; each owner adds the link in its own Change.
- `engineering/architecture` holds no entry point. A105 is it.
- The statement that KAAL's Solution is itself a delivery solution appears nowhere.
