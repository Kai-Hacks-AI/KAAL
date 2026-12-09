---
id: GAP3
guid: b244419b-bb4f-48d6-a1c9-9ecaf85b102d
targets: [b28b2755-0b8d-4198-ad26-803d252df131]
---

# GAP3 - the package has no compiled form

There is no `tsconfig.json` and `bin` names a source file, so Pick has nothing to compile and the built package would carry the source script as it is. The package must declare its build the way SHARES and BOOTS do, with the Skill source as the declared Skill, and its `bin` must name the compiled script.
