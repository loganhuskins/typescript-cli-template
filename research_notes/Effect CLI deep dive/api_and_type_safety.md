# Effect CLI: API, type safety and current status (as of 2026-12-10)

Conventions used in these notes:

- "v3 line" = `@effect/cli` 0.77.2 on `effect` 3.22.x. "v4 line" = the `effect/cli` module inside `effect` 4.2.1.
- **[LOCAL]** marks a first-hand check run on 2026-12-10 in `/tmp/claude-1000/s/528497809089/scratchpad/effect-tc` (Node 26.12.0, pnpm 12.23.0, TypeScript 7.0.2, Linux x64, Ryzen 9 3900X). These have no URL; everything else is linked.
- Registry facts were read from the npm registry JSON (`https://registry.npmjs.org/<pkg>`) on 2026-12-10.
- Statements about v4 source were read from the published `effect@4.2.1` tarball (it ships `src/`), and are linked to the same file on GitHub `main`. `main` moves, so line-level details can drift after 4.2.1.

## 1. Current state: versions, Effect 4 stability, what happened to the CLI package

### Takeaway
Effect 4 is stable (4.0.0 published 2026-10-01 UTC, announced 2026-09-30; latest 4.2.1 on 2026-12-06). The CLI is no longer a package: it is the `effect/cli` module inside `effect`, every export tagged `@stability unstable`, which by Effect's written policy allows breaking changes in minor releases. `@effect/cli` is frozen at 0.77.2 (2026-09-15) on a `v3` maintenance branch and received only small fixes in its final months. The earlier finding of `effect/unstable/cli` is out of date: that path existed in beta/RC only and has no compatibility export.

### Cited Findings

Versions and dates (npm registry, read 2026-12-10):

- `effect`: `latest` = 4.2.1 (2026-12-06); 4.2.0 (2026-12-02); 4.0.0 published 2026-10-01T03:11Z; dist-tag `prev` = 3.22.6 (2026-12-02); `rc` = 4.0.0-rc.118; `beta` = 4.0.0-beta.107. `effect@4.2.1` declares no dependencies, no peer dependencies and no `engines` — [npm registry: effect](https://registry.npmjs.org/effect)
- `@effect/cli`: `latest` = 0.77.2, published 2026-09-15. No `prev`, `beta` or `rc` tag and no 4.x version exists. Peers: `effect ^3.22.2`, `@effect/platform ^0.97.2`, `@effect/printer ^0.51.0`, `@effect/printer-ansi ^0.51.0`. Runtime deps: `ini ^4.1.3`, `toml ^4.3.0`, `yaml ^2.5.0`. Prior releases: 0.77.1 (2026-09-09), 0.77.0 (2026-07-30), 0.76.0 (2026-07-13), 0.75.2 (2026-06-04) — [npm registry: @effect/cli](https://registry.npmjs.org/@effect/cli)
- `@effect/platform`: `latest` tag = 0.97.2 (2026-09-09) but dist-tag `prev` = 0.97.4 (2026-11-19); 0.97.3 on 2026-10-22. No 4.x version exists (it was folded into `effect`). Peer: `effect ^3.22.2` — [npm registry: @effect/platform](https://registry.npmjs.org/@effect/platform)
- `@effect/platform-node`: `latest` = 4.2.1 (2026-12-06), 4.0.0 on 2026-10-01; `prev` = 0.108.4 (the Effect 3 line). 4.2.1 peers on `effect ^4.2.1` and `redis >=5.1.0 <7.0.0`, depends on `undici ^8.14.0` and `@effect/platform-node-shared 4.2.1`, and declares `engines.node >=22.19.0` — [npm registry: @effect/platform-node](https://registry.npmjs.org/@effect/platform-node)
- `@effect/printer` and `@effect/printer-ansi`: both `latest` = 0.51.0 (2026-07-30), peers `effect ^3.22.1` and `@effect/typeclass ^0.41.0`; no 4.x versions — [npm registry: @effect/printer](https://registry.npmjs.org/@effect/printer), [npm registry: @effect/printer-ansi](https://registry.npmjs.org/@effect/printer-ansi)
- `@effect/vitest`: `latest` = 4.2.1 (2026-12-06), peers `effect ^4.2.1` and `vitest >=5.0.0 <6.0.0`; `prev` = 0.30.1 — [npm registry: @effect/vitest](https://registry.npmjs.org/@effect/vitest)
- `typescript`: `latest` = 7.0.2 (2026-07-08); `rc` = 7.1.1-rc; `beta` = 7.1.0-beta — [npm registry: typescript](https://registry.npmjs.org/typescript)

Effect 4 stability and release:

- The official post says "Today, we're releasing Effect 4.0" and shows "Last updated Sep 30, 2026" — [Effect 4.0 blog post](https://effect.website/blog/releases/effect/40). The npm timestamp for 4.0.0 is 2026-10-01T03:11Z, so the "2026-10-01" in earlier project research and the "30 September" in the blog are the same release seen in different time zones — [npm registry: effect](https://registry.npmjs.org/effect)
- GitHub release notes label 4.0.0 as the first stable version of Effect v4 (as summarised by search; I did not open the release page itself) — [GitHub release effect@4.0.0](https://github.com/Effect-TS/effect/releases/tag/effect%404.0.0)
- LTS policy for 4.x: "Bug fixes until September 2029, or one year after 5.0 ships, whichever is later"; "Security fixes until September 2029, or two years after 5.0 ships, whichever is later" — [Effect 4.0 blog post](https://effect.website/blog/releases/effect/40)
- The same post: "Some of the newer modules are still tagged `@stability unstable` or `@stability experimental`, which means they may change in minor or patch releases." — [Effect 4.0 blog post](https://effect.website/blog/releases/effect/40)

What "unstable" means (exact policy text):

- "`@stability unstable` means an API may receive new features in patch releases and breaking changes in minor releases. `@stability experimental` means it may receive new features and breaking changes across patch versions. `@stability stable` and APIs without a stability tag follow strict semver. Every module and directly importable export declares its stability explicitly. Modules in packages other than `effect` are currently `@stability unstable`." — [MIGRATION.md](https://github.com/Effect-TS/effect/blob/main/MIGRATION.md)
- That last sentence means `@effect/platform-node` (needed to run a CLI on Node) is also unstable in the same sense — [MIGRATION.md](https://github.com/Effect-TS/effect/blob/main/MIGRATION.md)
- "v4 includes **unstable modules** under `effect/*` import paths. Their paths no longer contain an `unstable` segment"; "Imports using `effect/unstable/<module>` must drop the `unstable` segment... There are no compatibility exports for the old paths."; the unstable list begins "`ai`, `cli`, `cluster`, `devtools`, `eventlog`, ..." — [MIGRATION.md](https://github.com/Effect-TS/effect/blob/main/MIGRATION.md)
- During beta and RC the unstable modules lived under `effect/unstable/*`; explicit tags replaced that directory so that promotion to stable only changes a tag and not an import path. The same post admits that some modules meant to be unstable shipped in 4.0.0 without a tag and were corrected (4.0.1 on 5 October, 4.0.2 on the post's date; page "Last updated Oct 8, 2026"). The post does not list which modules — [Effect 4.0: The First Week](https://effect.website/blog/effect-4-first-week)
- **[LOCAL]** `effect@4.2.1`'s `package.json` exports `"./cli": "./dist/cli/index.js"` and blocks `"./cli/internal/*": null`; there is no `./unstable/*` export. Every export in `src/cli/index.ts` carries `@stability unstable` and `@since 4.0.0` (`CommandSpec` is `@since 4.1.3`). Same file on GitHub: [packages/effect/src/cli/index.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/index.ts)
- Docs still serve both URL shapes: `https://effect.website/docs/v4/api/effect/cli/Command` and the stale `https://effect.website/docs/v4/api/effect/unstable/cli/Command` both returned HTTP 200 on 2026-12-10 — [v4 API docs: effect/cli/Command](https://effect.website/docs/v4/api/effect/cli/Command), [stale path](https://effect.website/docs/v4/api/effect/unstable/cli/Command)

Has the unstable tag actually been exercised on the CLI since 4.0.0?

- The `effect` changelog has roughly 14 CLI entries between 4.0.0 and 4.2.1. Most are additions (`Flag.withOptionalValue` in 4.0.5; `Command.validate`, `Flag.withNegation`, `TerminalCapabilities` in 4.0.6; `CliError.userMessage`, `Completions.fromCommand` in 4.0.7; `CommandSpec` in 4.1.3) — [effect CHANGELOG](https://github.com/Effect-TS/effect/blob/main/packages/effect/CHANGELOG.md)
- One is a behaviour change shipped in a patch: 4.0.7 "Reject repeated occurrences of single-valued CLI flags instead of silently keeping the first value" — [effect CHANGELOG, PR #9872](https://github.com/Effect-TS/effect/pull/9872)
- The big rename happened before stable: in the RC series, "Rename CLI constructors to PascalCase, aligning scalar names with `Schema` and `Config`. This is a breaking change" (so `Flag.string` became `Flag.String`, `Prompt.text` became `Prompt.String`, and so on). Blog posts, skills and mirrors written against the beta use the lower-case names and the `effect/unstable/cli` path and no longer compile — [effect CHANGELOG, PR #8121](https://github.com/Effect-TS/effect/pull/8121)

Does `@effect/cli` still get releases?

- The repository has a `v3` branch; `packages/cli` exists there at 0.77.2 and returns 404 on `main` — [v3 branch packages/cli](https://github.com/Effect-TS/effect/tree/v3/packages/cli)
- The last commits touching `packages/cli` on `v3` are 2026-09-15 (version bump), 2026-09-09 ("Update TOML dependency to remove a vulnerability notice") and 2026-08-12 (escape quotes in completions). Nothing since 4.0.0 shipped — [@effect/cli CHANGELOG on v3](https://github.com/Effect-TS/effect/blob/v3/packages/cli/CHANGELOG.md)
- The rest of the v3 line is still being patched: `effect` 3.22.6 on 2026-12-02 and `@effect/platform` 0.97.4 on 2026-11-19 — [npm registry: effect](https://registry.npmjs.org/effect), [npm registry: @effect/platform](https://registry.npmjs.org/@effect/platform)

Migration guide and API distance:

- There is no CLI-specific migration guide. `MIGRATION.md` links thirteen sub-guides (services, cause, error handling, schema, and so on) and none is about the CLI — [MIGRATION.md](https://github.com/Effect-TS/effect/blob/main/MIGRATION.md)
- The CLI is covered by the generated rename reference `migration/v3-to-v4.md` (about 1.5 MB), which has module-level and per-API rows. Module map: `@effect/cli/Args -> effect/cli/Argument`, `@effect/cli/Options -> effect/cli/Flag`, `@effect/cli/ValidationError -> effect/cli/CliError`, `@effect/cli/BuiltInOptions -> effect/cli/GlobalFlag`, `@effect/cli/CommandDescriptor -> effect/cli/Completions`; `Command`, `HelpDoc`, `Primitive`, `Prompt` keep their names — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- Removed without a single replacement: `@effect/cli/CliApp`, `CliConfig`, `CommandDirective`, `ConfigFile`, `AutoCorrect` ("V4 suggestion distance is internal and fixed"), `Usage`, `HelpDoc/Span`; and `@effect/printer` / `@effect/printer-ansi` ("document algebra was removed in v4 with no direct replacement") — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- Per-API rows: "`Args.text` -> `Argument.String`"; "`Options.text` -> `Flag.String`"; "`Options.choice` -> `Flag.Literals`"; "`Args.repeated` -> `Argument.variadic`"; "`Options.withSchema` -> `Flag.withSchema`: Use the moved combinator with a v4 Schema constraint decoder"; "`Command.run` -> `Command.runWith`: Use runWith for the v3-style function that accepts an argv array; use run to read arguments from Stdio"; "`Options.orElseEither` -> `Flag.orElseResult(() => fallback)`: Either became Result and the fallback is lazy; v4 no longer rejects both flags being present." — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- Config files: "`ConfigFile.makeProvider` -> `none`: V4 has no API that discovers, parses, and composes config files; use FileSystem, a format parser, and ConfigProvider.fromUnknown explicitly." — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- The guide is not fully reliable: it says "`Options.repeated` -> `Flag.variadic`", but **[LOCAL]** `effect@4.2.1`'s `Flag` module exports no `variadic` (its exports include `atLeast`, `atMost`, `between`; only `Argument` has `variadic`). I used `Flag.atLeast(0)` for a repeated flag. Source: [packages/effect/src/cli/Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)

### Inferences
- The two lines are the same design (declarative config object, inferred handler input, `pipe`-based combinators) with a near-total rename. Porting a CLI is mostly mechanical search-and-replace plus three semantic changes: booleans are no longer implicitly optional (see section 2), `Command.run` no longer takes `process.argv`, and config-file support is gone.
- For a new project the v3 line is a dead end for the CLI specifically: no CLI commit since September 2026, five packages to pin, and a guaranteed rename migration later. The v4 line is the only one receiving CLI work, but "unstable" is a real contractual statement: with exact-pinned dependencies, every `effect` minor (4.1, 4.2 arrived about one and two months after 4.0) may break CLI code, and one patch (4.0.7) already changed parsing behaviour.
- Because all Effect 4 packages share one version and release together, pinning means pinning `effect` and `@effect/platform-node` to the identical version.

### Gaps
- No published Effect 3 end-of-life or support statement was found; the 4.0 post and InfoQ's coverage only state the 4.x policy ([InfoQ](https://infoq.com/news/2026/11/effect-4-0-release)).
- No roadmap or date for promoting `effect/cli` to stable was found.
- I did not capture the publish date of `@effect/platform-node` 0.108.4.
- "First week" post does not say whether `cli` was among the modules that shipped untagged in 4.0.0.

## 2. API shape: commands, arguments, flags, subcommands, handler, and what it takes to run

### Takeaway
On both lines a command is `Command.make(name, configObject, handler)` where the config object mixes positionals and flags and the handler receives one inferred object. A hello-world needs three import statements from two packages on v4 (`effect`, `@effect/platform-node`) or three imports from three packages on v3 (five packages installed), plus two Effect-specific concepts a non-Effect developer must learn: the handler returns an `Effect` (it is not an async function), and platform services are supplied as a `Layer` before `NodeRuntime.runMain`.

### Cited Findings

v3 line: official smallest program (verbatim from the package README):

```ts
// Import necessary modules from the libraries
import { Command } from "@effect/cli"
import { NodeContext, NodeRuntime } from "@effect/platform-node"
import { Console, Effect } from "effect"

// Define the top-level command
const command = Command.make("hello-world", {}, () =>
  Console.log("Hello World")
)

// Set up the CLI application
const cli = Command.run(command, {
  name: "Hello World CLI",
  version: "v1.0.0"
})

// Prepare and run the CLI application
cli(process.argv).pipe(Effect.provide(NodeContext.layer), NodeRuntime.runMain)
```

— [@effect/cli README on the v3 branch](https://github.com/Effect-TS/effect/blob/v3/packages/cli/README.md)

- The README's install steps are `@effect/cli` plus `@effect/platform-node` for Node; the registry additionally requires the peers `effect`, `@effect/platform`, `@effect/printer`, `@effect/printer-ansi` — [@effect/cli README](https://github.com/Effect-TS/effect/blob/v3/packages/cli/README.md), [npm registry: @effect/cli](https://registry.npmjs.org/@effect/cli)
- v3 `Command.run` signature: `(config) => (self: Command<Name, R, E, A>) => (args: ReadonlyArray<string>) => Effect<void, E | ValidationError, R | CliApp.Environment>`; the caller passes the full `process.argv` — **[LOCAL]** from `@effect/cli@0.77.2` `dist/dts/Command.d.ts`; module on GitHub: [packages/cli/src/Command.ts (v3)](https://github.com/Effect-TS/effect/blob/v3/packages/cli/src/Command.ts)
- v3 examples directory contains `minigit.ts`, `naval-fate.ts`, `prompt.ts` — [packages/cli/examples (v3)](https://github.com/Effect-TS/effect/tree/v3/packages/cli/examples)

v4 line: official example (abridged from the "Getting started with Effect CLI modules" file shipped inside the package at `ai-docs/src/70_cli/10_basics.ts`; elisions marked):

```ts
import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Console, Effect, Option, Schema } from "effect"
import { Argument, Command, Flag } from "effect/cli"

const workspace = Flag.String("workspace").pipe(
  Flag.withAlias("w"),
  Flag.withDescription("Workspace to operate on"),
  Flag.withDefault("personal")
)

const tasks = Command.make("tasks").pipe(
  Command.withSharedFlags({
    workspace,
    verbose: Flag.Boolean("verbose").pipe(
      Flag.withAlias("v"),
      Flag.withDescription("Print diagnostic output"),
      Flag.withDefault(false)
    )
  }),
  Command.withDescription("Track and manage tasks")
)

const create = Command.make(
  "create",
  {
    title: Argument.String("title").pipe(
      Argument.withDescription("Task title"),
      Argument.withSchema(Schema.NonEmptyString)
    ),
    priority: Flag.Literals("priority", ["low", "normal", "high"]).pipe(
      Flag.withDescription("Priority for the new task"),
      Flag.withDefault("normal")
    ),
    assignee: Flag.String("assignee").pipe(
      Flag.withDescription("Email address of the person to assign"),
      Flag.withSchema(Email),
      Flag.optional
    )
  },
  Effect.fn(function*({ assignee, priority, title }) {
    // Subcommands can read parent command input by yielding the parent command.
    const root = yield* tasks
    // ...
    yield* Console.log(`Created "${title}" in ${root.workspace} with ${priority} priority`)
    if (Option.isSome(assignee)) {
      yield* Console.log(`Assigned to ${assignee.value}`)
    }
  })
).pipe(Command.withDescription("Create a task") /* , Command.withExamples([...]) */)

// ... `list` subcommand elided ...

tasks.pipe(
  Command.withSubcommands([create, list]),
  Command.run({
    version: "1.0.0"
  }),
  // Provide the services for the platform you are targeting. In this case,
  // Node.js
  Effect.provide(NodeServices.layer),
  NodeRuntime.runMain
)
```

— [ai-docs/src/70_cli/10_basics.ts](https://github.com/Effect-TS/effect/blob/main/ai-docs/src/70_cli/10_basics.ts) (identical file read locally from `effect@4.2.1`)

- v4 `Command.run(command, { version, renderErrors? })` returns `Effect<void, E | CliError.CliError, R | Environment>` and reads argv from the `Stdio` service; `Command.runWith(command, config)` returns `(input: ReadonlyArray<string>) => Effect<...>` for explicit argv (already stripped of `node script`) — [packages/effect/src/cli/Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- v4 `Command.Environment` is `FileSystem.FileSystem | Path.Path | Terminal.Terminal | ChildProcessSpawner | Stdio.Stdio`; all five must be provided, which `NodeServices.layer` does on Node — [packages/effect/src/cli/Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- v4 has no app `name` option; the program name is the root command's name. v3's `CliApp` wrapper "was removed" — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- v4 `Command` module exports (complete list in 4.2.1): `make`, `run`, `runWith`, `withSubcommands`, `withHandler`, `withDescription`, `withShortDescription`, `withExamples`, `withAlias`, `withSharedFlags`, `withGlobalFlags`, `validate`, `unlisted`, `wizard`, `provide`, `provideEffect`, `provideEffectDiscard`, `provideSync`, `annotate`, `annotateMerge`, `isCommand` — **[LOCAL]** grep of `effect@4.2.1/src/cli/Command.ts`; [source](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- Subcommand handlers read parent flags by yielding the parent command (`const root = yield* tasks`) on v4, and the same pattern (`const { verbose } = yield* git`) on v3 — [ai-docs 10_basics.ts](https://github.com/Effect-TS/effect/blob/main/ai-docs/src/70_cli/10_basics.ts), [v3 Command.test.ts](https://github.com/Effect-TS/effect/blob/v3/packages/cli/test/Command.test.ts)

**[LOCAL]** Smallest complete programs I compiled and ran (both print `Hello world` for `hello world`):

```ts
// v4 line: effect@4.2.1 + @effect/platform-node@4.2.1 (deep imports; barrel imports also work)
import * as NodeRuntime from "@effect/platform-node/NodeRuntime"
import * as NodeServices from "@effect/platform-node/NodeServices"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as Argument from "effect/cli/Argument"
import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"

const hello = Command.make(
  "hello",
  { name: Argument.String("name"), shout: Flag.Boolean("shout").pipe(Flag.withDefault(false)) },
  ({ name, shout }) => Console.log(shout ? `HELLO ${name.toUpperCase()}` : `Hello ${name}`)
)

hello.pipe(Command.run({ version: "1.0.0" }), Effect.provide(NodeServices.layer), NodeRuntime.runMain)
```

```ts
// v3 line: @effect/cli@0.77.2 + effect@3.22.6 + @effect/platform-node@0.108.4
import { Args, Command, Options } from "@effect/cli"
import { NodeContext, NodeRuntime } from "@effect/platform-node"
import { Console, Effect } from "effect"

const hello = Command.make(
  "hello",
  { name: Args.text({ name: "name" }), shout: Options.boolean("shout") },
  ({ name, shout }) => Console.log(shout ? `HELLO ${name.toUpperCase()}` : `Hello ${name}`)
)

const cli = Command.run(hello, { name: "Hello", version: "1.0.0" })
cli(process.argv).pipe(Effect.provide(NodeContext.layer), NodeRuntime.runMain)
```

**[LOCAL]** Behavioural differences found while writing these:

- v4 `Flag.Boolean("verbose")` with no default is a **required** flag: omitting it fails with `Missing required flag: --verbose` (exit 1). Passing `--verbose` or `--no-verbose` works. On v3 `Options.boolean("verbose")` defaults to `false`. The v4 source comment confirms: "Omission fails unless the flag is made optional or given a fallback." — [packages/effect/src/cli/Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- v4 accepts flags before or after positionals (`copy a.txt --retries 3` works). The v3 README has a section "Important Note on Argument Order" — [@effect/cli README](https://github.com/Effect-TS/effect/blob/v3/packages/cli/README.md)
- Concept count for hello-world, v4: `Command.make`, `Argument`/`Flag` constructors, `pipe`, an `Effect`-returning handler (`Console.log` instead of `console.log`), `Command.run`, `Effect.provide(NodeServices.layer)`, `NodeRuntime.runMain`. Two installed packages, three import sources. v3: the same plus the `process.argv` call and a `name`; six installed packages (`effect`, `@effect/cli`, `@effect/platform`, `@effect/platform-node`, `@effect/printer`, `@effect/printer-ansi`), three import sources.

### Inferences
- The handler is the main adoption cost for a non-Effect team: any real work (fs, fetch, child processes) either has to be written with Effect's services or wrapped with `Effect.promise`/`Effect.tryPromise`. The CLI module cannot be used as a plain argv parser that returns a typed object; parsing and execution are fused in `Command.run`/`runWith`.
- Because `console.log` bypasses Effect's `Console` service, handlers that use it work but become invisible to `TestConsole` (I hit exactly this in my own test, see section 6).

### Gaps
- I found no official prose tutorial for `effect/cli` on effect.website beyond the API reference pages and the `ai-docs` example; the v3 README tutorial has no v4 equivalent that I could locate.

## 3. Type safety

### Takeaway
Handler input is fully inferred on both lines with no `as`/`any`: optional becomes `Option<T>` (not `T | undefined`), defaults remove the option wrapper and union in the default's type, choices become string-literal unions, repeated becomes an array, and handler failures land in a typed error channel. Two caveats: `orElse` gives a union but does not enforce mutual exclusion in v4, and validation is Effect Schema only; Zod 4 or any Standard Schema must be bridged by hand.

### Cited Findings

**[LOCAL]** Inferred types (taken from emitted `.d.ts`, TypeScript 7.0.2, `strict` + `exactOptionalPropertyTypes` + `noUncheckedIndexedAccess`, `module: nodenext`):

| Declaration (v4 / v3) | v4 inferred | v3 inferred |
|---|---|---|
| `Argument.String("source")` / `Args.text({ name: "source" })` | `string` | `string` |
| `...pipe(Argument.optional)` / `Args.optional` | `Option<string>` | `Option<string>` |
| `Flag.Int("retries")` / `Options.integer("retries")` | `number` | `number` |
| `Flag.Literals("format", ["json","text","yaml"]).pipe(Flag.withDefault("text"))` / `Options.choice(...).pipe(Options.withDefault("text"))` | `"json" \| "text" \| "yaml"` | `"json" \| "text" \| "yaml"` |
| `Flag.String("tag").pipe(Flag.atLeast(0))` / `Options.text("tag").pipe(Options.repeated)` | `readonly string[]` | `string[]` |
| `Flag.Int("port").pipe(Flag.orElse(() => Flag.String("socket")))` / `Options.orElse(...)` | `string \| number` | `string \| number` |
| `Flag.orElseResult(...)` / `Options.orElseEither(...)` | `Result<number, string>` | `Either<string, number>` |
| `Argument.String("files").pipe(Argument.variadic())` / `Args.repeated` | `readonly string[]` | `string[]` |

- The whole command types as (v4) `Command.Command<"copy", { readonly source: string; readonly dest: Option<string>; readonly retries: number; readonly format: "json" | "text" | "yaml"; readonly tag: readonly string[]; ... }, {}, never, never>`; v3 puts the same object in the fourth type parameter of `Command.Command<"copy", never, never, {...}>`.
- Negative checks (v4): assigning `input.dest` to `string` fails with TS2322 "Type 'Option<string>' is not assignable to type 'string'"; `input.tag[0]` is `string | undefined` under `noUncheckedIndexedAccess`; `input.format === "yaml"` on a two-member literal flag fails with TS2367 "no overlap".
- Typed error channel (v4): a handler that does `yield* new Boom()` (a `Data.TaggedError`) makes `Command.runWith(c, ...)([])` have type `Effect<void, Boom | CliError, Environment>`; assigning it to `Effect<void, CliError, Environment>` is a compile error.

Signatures behind the inference:

- `Flag.optional: <A>(param: Flag<A>) => Flag<Option.Option<A>>` — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- `Flag.withDefault: <const B>(defaultValue: B | Effect.Effect<B, CliError.CliError, Environment>) => <A>(self: Flag<A>) => Flag<A | B>`; the default may itself be an effect — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- `Flag.withFallbackConfig: <B>(config: Config.Config<B>) => <A>(self: Flag<A>) => Flag<A | B>` — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- `Flag.mapEffect: <A, B>(f: (a: A) => Effect.Effect<B, CliError.CliError, Environment>) => (self: Flag<A>) => Flag<B>`; siblings `map`, `mapTryCatch`, `filter`, `filterMap` — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- v4 constructors available on both `Flag` and `Argument`: `String`, `Boolean` (Flag only), `Int`, `Finite`, `Date`, `Literals`, `ChoiceWithValue`, `Path`, `File`, `Directory`, `FileText`, `FileParse`, `FileSchema`, `Redacted`, `KeyValuePair` (Flag only), `Never` — **[LOCAL]** export list of `effect@4.2.1`; [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts), [Argument.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Argument.ts)
- v3 `Options` has `choice`, `choiceWithValue`, `optional`, `repeated`, `atLeast`, `between`, `orElse`, `orElseEither`, `withDefault`, `withFallbackConfig`, `withFallbackPrompt`, `withSchema`, `fileSchema`, `keyValueMap` — **[LOCAL]** `@effect/cli@0.77.2` `dist/dts/Options.d.ts`; [Options.ts (v3)](https://github.com/Effect-TS/effect/blob/v3/packages/cli/src/Options.ts)

Mutually exclusive options:

- v4: "`Options.orElseEither` -> `Flag.orElseResult(() => fallback)`: Either became Result and the fallback is lazy; v4 no longer rejects both flags being present." — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- **[LOCAL]** confirmed: with `Flag.Int("pid").pipe(Flag.orElseResult(() => Flag.String("socket")))`, running `--pid 1 --socket s` exits 0 and silently yields the `pid` branch.
- The v4 mechanism for real exclusivity is `Command.validate`, added in 4.0.6: "`validate` checks the parsed input before the handler runs, for rules such as m[utually exclusive flags]..." (changelog entry truncated in my capture) — [effect CHANGELOG, PR #9655](https://github.com/Effect-TS/effect/pull/9655)

Schema integration:

- v4: "Arguments and flags parse plain strings; use `withSchema` to validate or transform the parsed value with any schema." Used as `Argument.withSchema(Schema.NonEmptyString)` and `Flag.withSchema(Email)` — [ai-docs 10_basics.ts](https://github.com/Effect-TS/effect/blob/main/ai-docs/src/70_cli/10_basics.ts)
- `Flag.withSchema` "Validates and transforms a flag value using a Schema codec" (Effect Schema) — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- Effect 4's Schema converts **to** Standard Schema (`Schema.toStandardSchemaV1`, returning `StandardSchemaV1<Encoded, Type>`) — [packages/effect/src/Schema.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/Schema.ts)
- **[LOCAL]** I found no API that goes the other way: grepping `effect@4.2.1`'s `Schema.ts` and every `src/cli/*.ts` for `fromStandardSchema` or a `StandardSchemaV1<`-typed parameter returned only `toStandardSchemaV1`. No CLI combinator accepts a Zod or Standard Schema value.
- **[LOCAL]** Zod 4 (zod 4.6.7) can be bridged manually and stays typed. This compiled and ran; `--port 70000` printed `Invalid value for flag --port: "70000". Expected: ✖ Too big: expected number to be <=65535` and exited 1:

```ts
const Port = z.int().min(1).max(65535)
port: Flag.Int("port").pipe(
  Flag.mapEffect((n) => {
    const r = Port.safeParse(n)
    return r.success
      ? Effect.succeed(r.data)
      : Effect.fail(new CliError.InvalidValue({ option: "port", value: String(n), expected: z.prettifyError(r.error), kind: "flag" }))
  })
)
```

### Inferences
- Typing strength is at the top of what TypeScript CLI libraries offer: nothing is stringly typed, and the error channel is something most alternatives lack entirely.
- The cost for this project's stack is that `Option<T>` (not `T | undefined`) and `Result` leak Effect data types into handler code, and Zod schemas already in use cannot be passed directly; a small `fromZod` helper around `Flag.mapEffect`/`Argument.mapEffect` would be needed, and Zod-derived help text (choices, defaults) would not flow into `--help`.
- `Flag<A | B>` for defaults means a default of a different type than the flag widens the union silently rather than erroring; `<const B>` keeps literals narrow.

### Gaps
- I did not test v3 `Options.withSchema` or v3 Zod bridging first-hand.
- I did not capture the full text of the `Command.validate` documentation; only the changelog summary.

## 4. Built-in features

### Takeaway
Both lines ship help, version, shell completions, wizard mode, a log-level flag, env/config fallbacks, prompts and "did you mean" suggestions. v4 adds PowerShell completions, `-v` for version, `--no-<flag>` negation, examples in help, and fish/zsh/bash/powershell static scripts; v4 removes the config-file module (`ConfigFile`) and configurable autocorrect distance.

### Cited Findings

- v3 built-ins per README: `--completions` (bash, sh, fish, zsh), `-h/--help`, `--version`, `--wizard`, `--log-level` (`all`, `trace`, `debug`, `info`, `warning`, `error`, `fatal`, `none`) — [@effect/cli README](https://github.com/Effect-TS/effect/blob/v3/packages/cli/README.md)
- v4 built-ins are global flags in `GlobalFlag`: exports `Help`, `Version`, `Completions`, `Wizard`, `LogLevel`, `BuiltIns`, plus `Action`/`Setting` constructors for user-defined global flags — **[LOCAL]** export list; [GlobalFlag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/GlobalFlag.ts)
- v4 completion shells: `export type Shell = "bash" | "zsh" | "fish" | "powershell"` — [Completions.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Completions.ts)
- **[LOCAL]** v4 `--help` output for a root command lists exactly: `--help, -h`, `--version, -v`, `--wizard`, `--completions <bash|zsh|fish|powershell|sh|pwsh>`, `--log-level <all|trace|debug|info|warn|warning|error|fatal|none>`. `--completions fish` prints a static script headed "Static completion script for Fish" with install instructions. `--version` prints `demo v1.0.0`.
- **[LOCAL]** Note `-v` is taken by `--version` in v4 by default, yet the official example aliases `verbose` to `-v` as a shared flag ([ai-docs 10_basics.ts](https://github.com/Effect-TS/effect/blob/main/ai-docs/src/70_cli/10_basics.ts)); I did not test which wins.
- **[LOCAL]** "Did you mean": v4 prints `Unrecognized flag: --retrys in command demo copy` / `Did you mean this?` / `--retries`, and for a mistyped subcommand `Unknown subcommand "cpoy" for "demo"` / `Did you mean this?` / `copy`. On v3 the same typos produced `Expected to find option: '--retries'` and `Invalid subcommand for demo - use 'copy'` (no suggestion in these two cases, although v3 has an `AutoCorrect` module).
- v4 autocorrect is not configurable: "`@effect/cli/AutoCorrect` -> none: V4 suggestion distance is internal and fixed" — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- Env/config fallback, both lines: v3 `Options.withFallbackConfig(Config.boolean("VERBOSE"))` and `Args.withFallbackConfig(Config.string("REPOSITORY"))` — [v3 Command.test.ts](https://github.com/Effect-TS/effect/blob/v3/packages/cli/test/Command.test.ts); v4 `Flag.withFallbackConfig(config)` and `Argument.withFallbackConfig` — [Flag.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Flag.ts)
- **[LOCAL]** v4 `Flag.Int("port").pipe(Flag.withFallbackConfig(Config.Int("PORT")), Flag.withDefault(8080))`: `PORT=9000` gave 9000; unset gave 8080; `PORT=abc` failed with `Invalid value for flag --port: "config". Expected: SchemaError(Expected a string representing a finite number at ["PORT"])` (exit 1). The message's `"config"` placeholder is unpolished.
- Config files: v3 has `@effect/cli/ConfigFile` (and depends on `ini`, `toml`, `yaml` for it) — [npm registry: @effect/cli](https://registry.npmjs.org/@effect/cli); v4: "V4 has no API that discovers, parses, and composes config files; use FileSystem, a format parser, and ConfigProvider.fromUnknown explicitly." — [migration/v3-to-v4.md](https://github.com/Effect-TS/effect/blob/main/migration/v3-to-v4.md)
- Prompts: v4 `Prompt` module exports `String`, `Int`, `Number`, `Confirm`, `Toggle`, `Select`, `MultiSelect`, `AutoComplete`, `List`, `Password`, `Hidden`, `Date`, `File`, `all`, `run`, `custom`-style `Custom`; `Flag.withFallbackPrompt` / `Argument.withFallbackPrompt` prompt for a missing value — **[LOCAL]** export list; [Prompt.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Prompt.ts)
- Prompt fallbacks are skipped when the terminal cannot prompt (4.0.7): "Skip `Flag.withFallbackPrompt` and `Argument.withFallbackPrompt` fallbacks when `TerminalCapabilities.canPrompt` is `false`, failing with the original `Mi[ssing...]`" — [effect CHANGELOG, PR #9881](https://github.com/Effect-TS/effect/pull/9881)
- Colour handling (4.0.6): "Add a `TerminalCapabilities` reference and layer to `effect/cli`; built-in `Command` help, version, and error output now follows it, so `FORCE_COLOR` ena[bles...]" — [effect CHANGELOG, PR #8350](https://github.com/Effect-TS/effect/pull/8350)
- **[LOCAL]** With stdout piped, v4 help was plain text; v3 help contained ANSI escape codes even when piped.
- v4 extras with no v3 counterpart in my reading: `Flag.withNegation`/`withoutNegation` (4.0.6), `Flag.withOptionalValue` for `--color[=WHEN]` (4.0.5), `Command.withExamples`, `Command.withAlias` for subcommands, `Flag.withHidden`, `Command.unlisted`, `CommandSpec` for docs tooling (4.1.3), `Completions.fromCommand` (4.0.7) — [effect CHANGELOG](https://github.com/Effect-TS/effect/blob/main/packages/effect/CHANGELOG.md)
- Open request: help does not show default values — "`effect/cli`: show `withDefault` values in --help output", opened 2026-12-08 — [issue #11758](https://github.com/Effect-TS/effect/issues/11758). **[LOCAL]** consistent with my output: `--format choice      (choices: json, text, yaml)` shows no default.

### Inferences
- For an agent-oriented CLI the v4 help format (compact, column-aligned, plain when piped) is materially better than v3's verbose paragraph-per-option format.
- Losing `ConfigFile` matters little here: v3's implementation pulled three parser dependencies; v4 keeps the core dependency-free and leaves config files to the application.

### Gaps
- Wizard mode and prompts were not exercised interactively.
- I did not verify dynamic (runtime) completions; only static script generation was observed.
- Whether built-in flags can be individually disabled was not tested (the `CliConfig` module exposes `builtIns`, per [Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts), which suggests yes).

## 5. Error handling and exit codes

### Takeaway
Nothing in the CLI module exits the process. `Command.run` returns an Effect whose error channel is `HandlerErrors | CliError`; it prints help to stdout and the error to stderr, then re-fails. Exit codes come from `NodeRuntime.runMain`, which does call `process.exit(code)` but only for non-zero codes or after a signal. Usage errors exit 1 (not the conventional 2); a custom code is one property on the error class.

### Cited Findings

- v4 `Command.run`/`runWith` docs: "Help, version, and parse error output is written through `CliOutput.Presenter`. Help documents are always presented. By default, parse error details are also presented, and handler failures annotated with `CliError.userMessage`, including `CliError.UserError`, are rendered with the installed `CliOutput.Formatter` before the error is rethrown. Set `renderErrors` to `false` when the host application owns error rendering." — [Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- v4 `CliError` union members: `UnrecognizedOption`, `DuplicateOption`, `MissingOption`, `MissingArgument`, `InvalidValue`, `UnknownSubcommand`, `UnexpectedArgument`, `ValidationError`, `ShowHelp`, `UserError` — **[LOCAL]** export list; [CliError.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/CliError.ts)
- Parse errors are wrapped: the implementation maps them to `new CliError.ShowHelp({ commandPath, errors: [...] })`, shows help, then `Effect.fail(error)` — [Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- Exit-code rules of `Runtime.defaultTeardown` (marked `@stability stable`): "`0` for successful completion... `130` for interruption-only failures with any unannotated reason. The squashed error's `errorExitCode` value for other failures when present. `1` for other failures." — [packages/effect/src/Runtime.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/Runtime.ts)
- Custom exit code: `class MyError extends Data.TaggedError("MyError") { readonly [Runtime.errorExitCode] = 42 }` — [Runtime.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/Runtime.ts)
- User-facing message without wrapping: "Add the `CliError.userMessage` annotation so `Command.run` renders tagged handler errors without wrapping them in `CliError.UserError`" (4.0.7) — [effect CHANGELOG, PR #8349](https://github.com/Effect-TS/effect/pull/8349)
- `process.exit`: v4 `NodeRuntime.runMain` runs `teardown(exit, (code) => { if (receivedSignal || code !== 0) { process.exit(code) } })` and installs SIGINT/SIGTERM handlers; on success with no signal it lets the event loop drain — [platform-node-shared NodeRuntime.ts](https://github.com/Effect-TS/effect/blob/main/packages/platform/node-shared/src/NodeRuntime.ts) (path per the repo's package table; text read **[LOCAL]** from `@effect/platform-node-shared@4.2.1/src/NodeRuntime.ts`)
- **[LOCAL]** v3's `@effect/platform-node-shared@0.61.2` `internal/runtime.js` also contains `process.exit(code)`.

**[LOCAL]** Observed behaviour, v4 (`effect@4.2.1`):

| Case | stdout | stderr | exit |
|---|---|---|---|
| `--help`, `copy --help`, `--version` | help / version | empty | 0 |
| missing required flag | full help for the subcommand | `ERROR` + `Missing required flag: --retries` | 1 |
| bad enum `--format xml` | full help | `Invalid value for flag --format: "xml". Expected: "json" \| "text" \| "yaml"` | 1 |
| `--retries abc` | full help | `Invalid value for flag --retries: "abc". Expected a string representing a finite number` | 1 |
| unknown flag / subcommand | full help | message + `Did you mean this?` | 1 |
| handler fails with tagged error carrying `[Runtime.errorExitCode] = 44` and a `[CliError.userMessage]` getter | empty | `ERROR` + `missing not found` | 44 |
| handler dies with a defect (`Effect.die(new Error("defect"))`) | `[12:18:43.912] ERROR (#1): Error: defect` + stack (on **stdout**) | empty | 1 |

- In-process, the failure value is inspectable data: `{"_tag":"ShowHelp","commandPath":["serve"],"errors":[{"_tag":"InvalidValue","option":"port","value":"70000",...}],"~effect/Runtime/errorExitCode":1,"~effect/Runtime/errorReported":false}`.

**[LOCAL]** Observed behaviour, v3 (`@effect/cli@0.77.2`): usage errors exit 1; the human message goes to stderr (for example `Expected to find option: '--retries'`), and in addition a log line such as `[12:15:43.175] ERROR (#17):  Error: {"_tag":"MissingValue","error":{"_tag":"Paragraph",...}}` is written to **stdout**. No help is printed on error. `--version` prints `1.0.0`.

### Inferences
- v4's model suits machine consumers better than v3's (clean stderr message, structured in-process error, per-error exit codes), but two defaults would need overriding for an agent-facing CLI: usage errors exit 1 rather than 2, and the full help is dumped to stdout on every usage error, which pollutes stdout for callers that parse it. `renderErrors: false` plus a custom `CliOutput` layer is the documented escape hatch; I did not test how much it suppresses (the doc says "Help documents are always presented").
- Unhandled defects log to stdout via the default logger on both lines; a CLI that reserves stdout for data needs a logger layer that targets stderr.

### Gaps
- No official statement on why usage errors map to exit 1 rather than 2, and no built-in distinction between usage and runtime failures in the exit code, was found.
- Not tested: whether `renderErrors: false` also suppresses the help dump; SIGINT exit code (documented as 130).

## 6. Testability

### Takeaway
Commands are tested in-process by calling `Command.runWith(command, { version })(argvArray)` and providing test layers; no subprocess, no `process.argv`, no `process.exit`. Effect 4 ships `TestConsole` and `TestTerminal` in `effect/testing`, `FileSystem.layerNoop`, and `Stdio.layerTest`; `@effect/vitest` adds `it.effect`. `@effect/vitest` 4.2.1 requires Vitest 5.

### Cited Findings

- Official v4 test setup (verbatim head of the CLI's own test file):

```ts
import { assert, describe, expect, it } from "@effect/vitest"
import { Context, Effect, Exit, FileSystem, Layer, Option, Path, Redacted, Runtime, Schema, Stdio } from "effect"
import { Argument, CliConfig, CliError, CliOutput, Command, Flag, GlobalFlag, Prompt, TerminalCapabilities } from "effect/cli"
import { ChildProcessSpawner } from "effect/process"
import { TestConsole, TestTerminal } from "effect/testing"

const TestLayer = Layer.mergeAll(
  ActionsLayer,
  TestConsole.layer,
  FileSystem.layerNoop({}),
  Path.layer,
  TestTerminal.layer(),
  CliOutput.layer(CliOutput.defaultFormatter({ colors: false })),
  Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, ChildProcessSpawner.make(() => Effect.die("Not implemented"))),
  Stdio.layerTest({})
)

it.effect("omits styles from wizard headings and command blocks when colors are disabled", () =>
  Effect.gen(function*() {
    const command = Command.make("greet", { name: Flag.String("name") }, () => Effect.void)
    yield* TestTerminal.inputText("Alice\n\n")
    yield* Command.runWith(command, { version: "1.0.0" })(["--wizard"])
    const logs = (yield* TestConsole.logLines).join("\n")
    assert.include(logs, "$ greet --name Alice")
  }).pipe(Effect.provide([TestLayer, /* ... */])))
```

(lightly condensed: layer constants inlined, one assertion and one layer elided) — [packages/effect/test/cli/Command.test.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/test/cli/Command.test.ts)

- The `Command.run`/`runWith` doc comments carry runnable test examples using `Stdio.layerTest({ args: Effect.succeed(["--name", "Alice"]) })`, `FileSystem.layerNoop({})` and a stub `Terminal` — [Command.ts](https://github.com/Effect-TS/effect/blob/main/packages/effect/src/cli/Command.ts)
- `effect/testing` contains `TestClock`, `TestConsole`, `TestSchema`, `TestTerminal`; `TestConsole` exposes `logLines`, `errorLines`, `warnLines`, `infoLines`, `debugLines`, `traceLines` — **[LOCAL]** listing of `effect@4.2.1/src/testing`; [packages/effect/src/testing](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/testing)
- v3 tests use the real `NodeContext` layer plus `@effect/vitest`, and the v3 test tree has hand-rolled mocks under `test/services` — [v3 Command.test.ts](https://github.com/Effect-TS/effect/blob/v3/packages/cli/test/Command.test.ts), [v3 packages/cli/test](https://github.com/Effect-TS/effect/tree/v3/packages/cli/test)
- `@effect/vitest@4.2.1` peers on `vitest >=5.0.0 <6.0.0` — [npm registry: @effect/vitest](https://registry.npmjs.org/@effect/vitest)

**[LOCAL]** A test I wrote and ran (vitest 5.1.2, `@effect/vitest` 4.2.1, `effect` 4.2.1): 2 passed, total duration 453 ms.

```ts
import { assert, describe, it } from "@effect/vitest"
import { Console, Effect, Exit, Layer } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { TestConsole } from "effect/testing"
import * as NodeServices from "@effect/platform-node/NodeServices"

const greet = Command.make("greet", {
  name: Argument.String("name"),
  times: Flag.Int("times").pipe(Flag.withDefault(1))
}, ({ name, times }) =>
  Effect.forEach(Array.from({ length: times }), () => Console.log(`Hello ${name}`), { discard: true }))

const run = Command.runWith(greet, { version: "1.0.0" })
const TestLayer = Layer.mergeAll(TestConsole.layer, NodeServices.layer)

describe("greet", () => {
  it.effect("prints greeting", () =>
    Effect.gen(function*() {
      yield* run(["Ada", "--times", "2"])
      assert.deepStrictEqual(yield* TestConsole.logLines, ["Hello Ada", "Hello Ada"])
    }).pipe(Effect.provide(TestLayer)))
  it.effect("fails with typed usage error, no process.exit", () =>
    Effect.gen(function*() {
      const exit = yield* Effect.exit(run(["Ada", "--times", "x"]))
      assert.isTrue(Exit.isFailure(exit))
      assert.match((yield* TestConsole.errorLines).join("\n"), /Invalid value for flag --times/)
    }).pipe(Effect.provide(TestLayer)))
})
```

- **[LOCAL]** Pitfall hit: my first version of the handler called the global `console.log`; the command ran but `TestConsole.logLines` was empty and the test failed. Output is only capturable if handlers use Effect's `Console`.
- **[LOCAL]** `@effect/vitest` is optional: the same `runWith` program also ran under plain `Effect.runPromise(...)` in a Node script, returning captured stdout lines, stderr lines and the failure `Exit` as data.

### Inferences
- Testability is the strongest argument for Effect CLI: argv in, captured output and a typed `Exit` out, with filesystem and terminal swappable by layer. It only pays off if the application code itself is written against Effect services; code that uses `node:fs` or `console` directly is not intercepted.
- The Vitest 5 peer requirement is a constraint to check against the template's Vitest version.

### Gaps
- No official "testing a CLI" guide page was found; the cited examples are doc comments and the library's own tests.
- I did not test `FileSystem.layerNoop` overrides or `TestTerminal` input first-hand.

## 7. Strict TypeScript, TypeScript 7 and type-check performance

### Takeaway
Both lines type-check cleanly in user code under `strict` + `exactOptionalPropertyTypes` + `noUncheckedIndexedAccess` + `module: nodenext` on TypeScript 7.0.2. With `skipLibCheck: false`, v4 has zero errors and v3 has one (a missing `@types/ws` in a transitive package). Effect's docs require only `strict`; they do not recommend `noUncheckedIndexedAccess`, and treat `exactOptionalPropertyTypes` as optional (Schema docs) or required only for `effect/ui`. TypeScript 7 is officially "recommended".

### Cited Findings

- Requirements in the repository README (v4): "**TypeScript 5.9 or newer.** TypeScript 7 is recommended for the best performance and compatibility with Effect's TypeScript tooling."; "**Node.js 22.19 or newer** is the general minimum for running Effect on Node.js."; "**Strict type-checking:** the `strict` flag must be enabled in your `tsconfig.json`." — [Effect README](https://github.com/Effect-TS/effect/blob/main/README.md)
- v4 installation docs repeat "TypeScript 5.9 or newer" and the TypeScript 7 recommendation, and tell the reader to "verify that the value of the `strict` option is set to `true`"; they mention neither `exactOptionalPropertyTypes` nor `noUncheckedIndexedAccess`. The same page says "Node.js 18 or newer, Deno, and Bun are supported", which conflicts with the README's 22.19 and with `@effect/platform-node`'s `engines.node >=22.19.0` — [v4 installation docs](https://effect.website/docs/v4/getting-started/installation/), [npm registry: @effect/platform-node](https://registry.npmjs.org/@effect/platform-node)
- v3 installation docs: "TypeScript 5.4 or newer" and `strict` only — [v3 installation docs](https://effect.website/docs/getting-started/installation/)
- v3 Schema docs, Requirements: "TypeScript 5.4 or newer."; "The `strict` flag enabled in your `tsconfig.json` file."; "(Optional) The `exactOptionalPropertyTypes` flag enabled in your `tsconfig.json` file.", with the snippet `"strict": true, "exactOptionalPropertyTypes": true // optional`; the module "takes advantage of the `exactOptionalPropertyTypes` option" — [v3 Schema introduction](https://effect.website/docs/schema/introduction/)
- v4 `effect/ui` docs (shipped in the package): "Effect UI requires `strict` and `exactOptionalPropertyTypes` in `tsconfig.json`." This is the only place I found the flag stated as required, and it is not about the CLI — **[LOCAL]** `effect@4.2.1/ai-docs/src/90_ui/01_basics/index.md`; tree: [ai-docs](https://github.com/Effect-TS/effect/tree/main/ai-docs/src)
- The Effect repo itself has compiled with the flag since 2023: PR "Enable `exactOptionalPropertyTypes` accross the board" — [PR #1846](https://github.com/Effect-TS/effect/pull/1846)
- TypeScript 7 tooling: `@effect/tsgo` is "A wrapper for both TSRS and TypeScript-Go that builds the Effect Language Service"; `@effect/tsgo@0.77.0` lists supported TypeScript versions "`7.0.2`, `7.1.0-beta`, `7.1.1-rc`, `7.2.0-dev.20261208.1`"; "you still need a native TypeScript install alongside `@effect/tsgo`: `typescript` >= 7" — [Effect-TS/tsgo README](https://github.com/Effect-TS/tsgo/blob/main/README.md)
- Type-level issue (not CLI): "HttpRouter.serve: requirements channel degrades to any over large complex service unions (distributive conditional instantiation w[...])", active December 2026 — [issue #11612](https://github.com/Effect-TS/effect/issues/11612)
- GitHub issue search on 2026-12-10 for `repo:Effect-TS/effect is:issue is:open "effect/cli"` returned one result (the help-defaults request #11758); a search for `noUncheckedIndexedAccess` returned nothing — [issue #11758](https://github.com/Effect-TS/effect/issues/11758)

**[LOCAL]** Compile results (TypeScript 7.0.2; tsconfig: `target es2024`, `module`/`moduleResolution nodenext`, `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `declaration`, `types: ["node"]`; two source files per line: the sample command and a type probe; wall time is whole `tsc -p .` with emit, three runs each):

| | v4 line (`effect@4.2.1`) | v3 line (`@effect/cli@0.77.2`) |
|---|---|---|
| Errors, `skipLibCheck: false` | 0 | 1: `@effect/platform-node-shared/dist/dts/NodeSocketServer.d.ts(12,21): error TS7016: Could not find a declaration file for module 'ws'` |
| Errors, `skipLibCheck: true` | 0 | 0 |
| `tsc` wall time, `skipLibCheck: false` | 1096 / 1134 / 1154 ms | 556 / 541 / 537 ms |
| `tsc` wall time, `skipLibCheck: true` | 226 / 224 / 245 ms | 145 / 156 / 147 ms |
| `--extendedDiagnostics` (skipLibCheck true): files / lines | 801 / 437,368 | 707 / 282,293 |
| types / instantiations | 6,219 / 9,602 | 4,117 / 5,921 |
| memory used | 189 MB | 142 MB |

- The sample command on each line had: a required positional, an optional positional, an integer flag, a three-way enum flag with a default, a repeated string flag, a boolean flag, mounted as a subcommand of a root command. No `as`, no `any`, no explicit type annotations on the handler parameter.
- The v3 `skipLibCheck: false` error disappears if `@types/ws` is installed (the v4 line pulls `@types/ws` in transitively, the v3 line does not); I did not install it to confirm.
- One TS 7 config note unrelated to Effect: TS 7.0.2 rejected `outDir` without an explicit `rootDir` (TS5011).

### Inferences
- There is no evidence of `exactOptionalPropertyTypes` or `noUncheckedIndexedAccess` friction for CLI code on either line; v4's CLI types even use `| undefined` on optional config properties (`renderErrors?: boolean | undefined`), the pattern that keeps them compatible with the flag.
- With TypeScript 7 the type-check cost of a small Effect CLI is negligible (about 0.2 s with `skipLibCheck: true`, about 1.1 s without on v4). The historical "Effect is slow to type-check" concern is not reproduced at this scale on tsgo; my sample is tiny, so this says nothing about large Effect codebases.
- v4 passing `skipLibCheck: false` cleanly is a point in its favour for a template that wants full lib checking.

### Gaps
- No published benchmark of Effect 4 type-check time under TypeScript 7 versus 5.x/6.x was found; the README's "best performance" claim is unquantified.
- No reported CLI-specific issue under `exactOptionalPropertyTypes` was found; my GitHub searches were shallow (unauthenticated API, noisy results), so absence of evidence is weak.
- Not tested: TypeScript 7.1 RC, the `@effect/tsgo` language service, or `isolatedDeclarations`.

## 8. First-hand check: install footprint and cold start

### Takeaway
The v4 line installs far fewer packages (2 direct, 14 production packages including optional-peer `redis` and type packages; 16 with TypeScript and `@types/node`) than v3 (6 direct, 53 production package directories including platform-specific optional binaries), but `effect@4.2.1` alone is 87 MB on disk because it ships `src/`, docs and every merged module. Cold start is the weak spot: `--help` takes about 570 ms (v4) or 815 ms (v3) with idiomatic barrel imports, against 27 ms for bare Node; deep imports cut that to about 250 ms (v4) and 450 ms (v3).

### Cited Findings

All rows **[LOCAL]** (2026-12-10; Node 26.12.0, pnpm 12.23.0, Linux x64; measured before adding zod/vitest to the scratch project).

Install:

| | v4 line | v3 line |
|---|---|---|
| Direct runtime deps | `effect@4.2.1`, `@effect/platform-node@4.2.1` | `effect@3.22.6`, `@effect/cli@0.77.2`, `@effect/platform@0.97.4`, `@effect/platform-node@0.108.4`, `@effect/printer@0.51.0`, `@effect/printer-ansi@0.51.0` |
| Packages in `node_modules/.pnpm` (incl. `typescript`, its platform binary, `@types/node`) | 16 | 41 |
| Production packages (`pnpm ls --prod --depth Infinity`) | 14: `effect`, `@effect/platform-node`, `@effect/platform-node-shared`, `undici`, `ws`, `redis` + 5 `@redis/*`, `@types/node`, `@types/ws`, `undici-types` | 53 entries, including `@effect/cluster`, `@effect/rpc`, `@effect/sql`, `@effect/workflow`, `@effect/experimental`, `@effect/typeclass`, `fast-check`, `msgpackr` (+ native extract binaries), `@parcel/watcher` (+ 13 platform variants listed), `kubernetes-types`, `ini`, `toml`, `yaml`, `undici`, `ws`, `uuid`, `mime`, `multipasta`, `find-my-way-ts` |
| `node_modules` size (`du -sh`, incl. 31 MB of TypeScript 7) | 141 MB (119 MB apparent) | 114 MB (95 MB apparent) |
| `effect` package alone | 87 MB | 33 MB |
| Production packages, apparent size | about 91 MB | about 64 MB |
| Install-time notes | none | pnpm reported `ERR_PNPM_IGNORED_BUILDS` for `@parcel/watcher@2.6.0` and `msgpackr-extract@3.0.7` (native build scripts not approved); install still completed |

- `redis` appears on v4 only because pnpm auto-installs the `redis` peer of `@effect/platform-node`; the registry lists it as a peer ([npm registry: @effect/platform-node](https://registry.npmjs.org/@effect/platform-node)). I did not check whether it is marked optional in `peerDependenciesMeta`.
- `effect@4.2.1` has zero runtime dependencies ([npm registry: effect](https://registry.npmjs.org/effect)); everything else on the v4 line comes from `@effect/platform-node`.

Cold start (wall time of `node <file> ...`, best of 3 unless noted; bare `node -e 0` = 27 ms):

| Measurement | v4 line | v3 line |
|---|---|---|
| Sample CLI `--help`, barrel imports as in official examples (5 runs) | 573 / 591 / 582 / 583 / 580 ms | 832 / 813 / 807 / 833 / 808 ms |
| Hello-world `--help`, deep imports (`effect/cli/Command`, `@effect/platform-node/NodeServices`, ...) | 253 ms | 452 ms |
| Hello-world run, deep imports | 240 ms | 454 ms |
| `import("effect")` alone | 253 ms | 307 ms |
| `import("effect/Effect")` alone | 89 ms | n/a |
| `import("effect/cli")` / `import("@effect/cli")` alone | 209 ms | 393 ms |
| `import("@effect/platform-node")` alone (barrel) | 361 ms | 666 ms |
| `import("@effect/platform-node/NodeServices")` / `NodeContext` | 211 ms | 307 ms |
| `import("@effect/platform-node/NodeRuntime")` | 94 ms | n/a |
| `import("@effect/platform")` alone | n/a | 472 ms |

- These are unbundled ESM loads from `node_modules`; no bundler, no V8 compile cache, no snapshot.

### Inferences
- The `@effect/platform-node` barrel is the main cold-start cost (it pulls HTTP, sockets, cluster, Redis and worker modules). Deep imports are effectively mandatory for an acceptable start time, and even then about 220 ms of overhead remains over bare Node. A bundler with tree-shaking would likely reduce this further (the 4.0 post claims large bundle-size reductions: a minimal Effect+Stream+Schema program "from 35.6 kB in 3.x to 7.1 kB" per [InfoQ](https://infoq.com/news/2026/11/effect-4-0-release), which notes the figures are not independently reproduced), but that conflicts with the "no build transforms" preference.
- Against the stated preference for few runtime dependencies: v4 is "few packages, very large package"; v3 is "many packages, including native optional binaries". Neither is light. If `NodeServices.layer` could be replaced by hand-assembling only `NodeFileSystem`, `NodePath`, `NodeTerminal`, `NodeStdio` and `NodeChildProcessSpawner` layers (all exist as separate modules in `@effect/platform-node@4.2.1`), import cost might drop further; I did not test this.

### Gaps
- No bundled or compile-cached start time was measured.
- Sizes are for one platform (Linux x64) and include pnpm hard-link accounting; they are indicative, not exact.
- Single machine, no statistical treatment; treat timings as ±10%.

## 9. Which line should a new project use?

### Takeaway
If Effect CLI is chosen at all, use the Effect 4 built-in module (`effect/cli` in `effect@4.2.1` with `@effect/platform-node@4.2.1`, exact-pinned to the same version). The v3 `@effect/cli` line has had no CLI changes since September 2026, needs six packages, fails `skipLibCheck: false`, starts slower and guarantees a rename migration. The price of v4 is the `@stability unstable` contract and Effect-only validation.

### Cited Findings
- v4 is where CLI work happens: about 14 CLI changelog entries between 4.0.0 (2026-10-01) and 4.2.1 (2026-12-06); v3's last CLI commit is 2026-09-15 — [effect CHANGELOG](https://github.com/Effect-TS/effect/blob/main/packages/effect/CHANGELOG.md), [@effect/cli CHANGELOG (v3)](https://github.com/Effect-TS/effect/blob/v3/packages/cli/CHANGELOG.md)
- v4 unstable contract: "may receive new features in patch releases and breaking changes in minor releases" — [MIGRATION.md](https://github.com/Effect-TS/effect/blob/main/MIGRATION.md)
- 4.x is supported for bug fixes "until September 2029, or one year after 5.0 ships, whichever is later" — [Effect 4.0 blog post](https://effect.website/blog/releases/effect/40)
- Node floor for the v4 Node platform package is `>=22.19.0`, satisfied by Node 26 — [npm registry: @effect/platform-node](https://registry.npmjs.org/@effect/platform-node)
- Stack fit, **[LOCAL]**: v4 compiled clean on TypeScript 7.0.2 with all strict flags and `skipLibCheck: false`; ESM-only `nodenext` resolution worked for barrel and deep imports; no decorators or build transforms are involved; Vitest integration requires Vitest 5.

### Inferences
- Fit against the target stack:
  - Node 26, pnpm, ESM only, TypeScript 7 strict, no decorators/transforms: satisfied by v4.
  - Exact-pinned dependencies: compatible, and necessary, since minors may break CLI code.
  - Zod 4 already in use: poor fit. Validation is Effect Schema; Zod needs a hand-written bridge and adds a second schema system to the project.
  - Few runtime dependencies: mixed. Two direct packages, but 87 MB of `effect` and an `undici`/`ws`/`redis` tail from the platform package.
  - Vitest: fine if on Vitest 5; excellent in-process testability.
- The decisive non-technical factor for a developer "who does not otherwise use Effect" is that Effect CLI is not a standalone parser: handlers are Effects, services come from layers, optionals are `Option`. Adopting it means adopting Effect for the command layer at minimum. The benefits (typed error channel, per-error exit codes, layer-based testing) are real but are Effect benefits rather than CLI-parser benefits.
- Cold start of roughly 250 ms (deep imports) to 570 ms (idiomatic imports) is a notable cost for a CLI invoked repeatedly by agents or scripts.

### Gaps
- No independent (non-Effect-team) production reports of `effect/cli` on 4.x were reviewed; commentary found was secondary ([stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)) and not examined in depth.
- No comparison against other CLI frameworks is made here; that is outside this note's scope.
