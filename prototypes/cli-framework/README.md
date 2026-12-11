# PROTOTYPE: CLI framework comparison (throwaway)

Answers the question behind ADR 0001 in spec issue #1: **Crust or no framework (`node:util` `parseArgs` + Zod 4)?**
**Verdict: Crust**, recorded in `docs/adr/0001-crust-as-the-cli-framework.md` on `main`.
Nothing here is production code. Run on 2026-12-10 with Node 26.12.0, pnpm 12.23.0, TypeScript 7.0.2, Zod 4.6.7,
`@crustjs/core` and `@crustjs/extensions` 0.8.0.

## Run it

```sh
(cd no-framework && pnpm install) && (cd crust && pnpm install)
./compare.sh     # the same 15 invocations through both CLIs: stdout, stderr, exit code
```

Both implement `proto pack <output> [label] [files...] (--all | --only <kind>) [--level 0-9] [--format text|json]`
and `proto remote add <name>`, plus `--help` and `--version`.

## Findings

| | No framework | Crust 0.8.0 |
|---|---|---|
| Compiles under the strict config, `skipLibCheck: false` | yes | yes |
| `tsc --noEmit` total time | 0.31 s | 0.43 s |
| Code for the two commands | 57 lines | 48 lines |
| Code the template must own | 134 lines (`lib.ts`) | 0 |
| Production packages beyond Zod | 0 | 6 (`@crustjs/*`, 1.2 MB) |
| Cold start, `--version` (median of 20) | 128 ms | 132 ms |
| Exit codes 0 / 1 / 2 for success / expected failure / usage error | yes | yes |

Bare `node` starts in 27 ms and `node` plus `import("zod")` in 77 ms, so Zod and type stripping dominate
start-up for both; Crust adds about 4 ms.

Behaviour differences seen in `./compare.sh`:

- Crust's usage errors name the flag or argument (`Missing required argument "<output>"`,
  `Flags "--all" and "--only" cannot be used together`). The no-framework version reports Zod paths
  (`expected string, received undefined → at positionals[0]`) and `parseArgs`' long unknown-option text.
- Crust's help is generated from the definitions (arguments section, defaults, choices). The no-framework help
  repeats the usage line, defaults and choices by hand next to the Zod schema, so the two can drift.
- Crust suggests a command for a typo (`Did you mean "pack"?`). `lib.ts` has no suggestions, completions,
  env-variable flags or argument help; each would be more owned code.
- Mutually exclusive flags are a typed `{ flag, value }` union in Crust. Without a framework it is a hand-written
  Zod `transform` with `as const`.
- `proto remote` with no subcommand prints help and exits 0 in Crust; `lib.ts` exits 2.
- A Crust flag with a `schema` still needs `type: "string"`; leaving it out was the one compile error while
  writing the prototype, and the message was a long union ending in "Property 'type' is missing".

Type errors for the same four deliberate mistakes were equally readable in both. Crust adds a custom message
for a default outside `choices` (`FIX_DEFAULT_CHOICE: "default must be one of choices"`).

### Crust churn

The unchanged Crust prototype was compiled against older releases:

| Crust | Released | Result |
|---|---|---|
| 0.7.0 | 2026-12-04 | compiles and runs |
| 0.6.1 | 2026-11-15 | fails: no `type: "exclusive"`, no `exitCode` in the action context |
| 0.5.6 | 2026-10-16 | fails: different `.command()` signature, and its own declarations fail the strict lib check |

So two of the features this prototype relies on are six days old, and code written against a release from
eight weeks ago does not compile today.

### Agent trial (weak evidence: one run per condition, Sonnet, no compiler feedback)

Each agent added `proto remote remove <name> [aliases...]` with seven inputs and an expected failure, writing
once without running anything. Submissions are in `trial/`.

| Condition | Compiled first time | Invocations correct (of 9) |
|---|---|---|
| No framework, code only | yes | 9 |
| Crust, code only | yes | 9 |
| Crust, with four docs pages | yes | 9 |

All three were correct, so the trial does not separate the options. The code-only Crust agent guessed
`multiple: true`, `type: "number"` and an optional exclusive group correctly from the existing command. The
with-docs agent used built-in `type: "integer"` with `min`/`max` where the others used a Zod schema.

## Not tested

Crust's in-process test helpers, its JSON/schema/MCP/skills extensions, shell completions, bundling, and
behaviour on the pinned Node 26.13.1 (this machine has 26.12.0).
