---
name: Skill Script Contract
type:
  name: KAAL Definition
  id: a07df32ba1ed40c7c25d60b00fb4ef868b816f65c8c65c4b9e5b6030cc41abb2
---

# Skill Script Contract

A Skill Script Contract is what a command in a Skill's `scripts/` folder promises to an agent that runs it. What must repeat exactly becomes a script, and a script repeats a mistake too, so each command states its result in one form that an agent and a check can both read. A capability meets the contract by what its commands do. It imports nothing from Core to do so.

Five rules:

1. **Name and place.** A command is `skills/<skill>/scripts/<command>.mjs`. `<command>` is a lowercase kebab-case verb, and one file is one command. `SKILL.md` names each command with its use.
2. **Function and command.** The file exports its pure function and runs as a command only when invoked directly, so a Case can call the function with data and a person can run the command.
3. **Exit code.** 0 is `PASS`, 1 is `FAIL` and 2 is `UNKNOWN`. Input the command cannot read, and a usage error, are `UNKNOWN`: a command never reports a pass for what it did not read.
4. **Report.** With `--json` the command prints exactly one JSON object `{ verdict, cause, recovery }` on standard output. Without it, it prints the same facts as text. Both forms are verbose on success and on failure: a success states what was judged, and a `FAIL` or an `UNKNOWN` states its cause and a corrective action.
5. **Reads.** The command reads files through Hosting and runs no git itself.

The contract states expectations. Core holds the definition and a pure judge of one observed run. Whether a package meets it is evidence from the package's own Case, or from Engineering's check, never a dependency of the package on Core.

What is judged today: Core's judge reads one observed run and judges rule 3 (exit code against verdict), rule 4 (the report's shape and its verbosity) and the kebab-case command name of rule 1. A report cannot show the rest, and nothing enforces it yet: the path and the `SKILL.md` declaration (rule 1), the exported pure function and direct invocation (rule 2), and reads through Hosting with no git (rule 5). An Engineering check for those needs its own PLAN.
