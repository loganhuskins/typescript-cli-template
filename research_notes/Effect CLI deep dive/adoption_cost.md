# Cost and consequences of adopting Effect solely for its CLI library (as of 10 December 2026)

Conventions used in these notes:

- **[LOCAL]** marks a first-hand check run on 2026-12-10 under `/tmp/claude-1000/s/528497809089/scratchpad/effect-cost` (Node v26.12.0, pnpm 12.23.0, Linux x64, AMD Ryzen 9 3900X, esbuild 0.28.2). These have no URL. Everything else carries a URL.
- Versions current on the npm registry at the time of the check [LOCAL, `npm view`]: `effect` 4.2.1 (`latest`), `effect` 3.22.6 (`prev`), `@effect/cli` 0.77.2 (peers on `effect ^3.22.2`, no 4.x tag), `@effect/platform` 0.97.2, `@effect/platform-node` 4.2.1 (`latest`) and 0.108.4 (`prev`), `@effect/printer` 0.51.0, `@effect/printer-ansi` 0.51.0, `commander` 15.1.0, `zod` 4.6.7, `@stricli/core` 1.3.0, `@optique/core` 1.4.0.
- Several web pages were read through a summarising fetch tool. Quotes are short and as returned by that tool; the report writer should treat wording as close but not guaranteed verbatim.

## 1. Containment: can Effect stay at the CLI entry point?

### Takeaway
Mechanically yes: an Effect CLI handler can call a plain async function through `Effect.tryPromise` and the rest of the code can stay Effect-free (verified locally, and at least one well-known project enforces an Effect-free public surface in CI). Practitioners nevertheless warn that the boundary is where the benefits are lost: typed errors, Layers for tests, Schema and Console-as-a-service only pay off in code that is itself written in Effect, so an edge-only adoption buys mostly the argument parser.

### Cited Findings
- [LOCAL] A handler written as `({ name }) => Effect.tryPromise(() => plain(name))`, where `plain` is an ordinary `async` function in a file with no Effect import, runs correctly on `effect` 4.2.1 + `@effect/platform-node` 4.2.1. When `plain` throws, the CLI logs `UnknownError: An error occurred in Effect.tryPromise` with the original error as `cause` and exits with code 1. So the plain code needs no Effect types, but its failures arrive in Effect as one untyped `UnknownError` unless the handler maps them.
- [LOCAL] The Effect 4 CLI entry point in the package's own example needs three imports: `effect`, `effect/cli`, and `@effect/platform-node` (`NodeRuntime.runMain`, `NodeServices.layer`). The example ships inside the package at `node_modules/effect/ai-docs/src/70_cli/10_basics.ts`.
- Effect's adoption guidance (as relayed by a search summary of Effect's own guide) says Effect is "incrementally adoptable", and also warns that partial adoption at scale can leave "a mixture of coding styles in the same codebase" — [Effect docs, via search summary; primary page not fetched](https://effect.website/docs/v4/getting-started/)
- The Effect team's "Myths" page says "You can start with 10–20 core functions and progressively add more", and describes Effect as "an app-level coordination library rather than a low-level operation wrapper" — [Effect: Myths](https://effect.website/myths/)
- A third-party Effect agent skill advises "Adopt Effect at boundaries first" and flags "async functions returning Effect values or mixing await with yield*" as migration smells; it lists domain services and shared utility modules as bad places to call `Effect.run*` — [Tessl registry: uinaf/effect-ts adoption-runtime.md](https://tessl.io/registry/uinaf/effect-ts/files/references/adoption-runtime.md)
- Gabriel Anhaia (DEV, dated May 5, year not shown on page) says successful adoption takes one of two shapes: a whole new service, or "a narrow seam" with a thin `runPromise` boundary; he warns against "scattering Effect.gen blocks through a plain-TS codebase" and notes each boundary is a conversion point where the error story can leak. For libraries he advises keeping Effect internal and exposing Promise-returning functions, because otherwise "every consumer of your library has just been opted into Effect" — [DEV: Effect-TS vs plain TypeScript](https://dev.to/gabrielanhaia/effectts-vs-plain-typescript-when-the-algebraic-effects-earn-their-keep-2pb8)
- Stork.ai's review of Effect 4.0 states "Half-adopting Effect can be worse than ignoring it entirely" and says small applications not fully committed to the Effect model should skip it — [Stork.ai: Effect 4.0 Is Powerful—and Riskier Than It Looks](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- In the Hacker News thread on the Effect 4.0 release, user chrysoprace asked: "Is there a way to implement Effect without it becoming a leaky abstraction that takes over your whole app?" — [HN item 49925812](https://news.ycombinator.com/item?id=49925812) (read via [mirror](https://zeli.app/story/49925812.md))
- A HERP engineer's July 2026 talk on why the team keeps using Effect names its main drawback as the flip side of how invasive it is ("侵襲性の高さの裏返し") — [Speaker Deck: Why Effect-TS? And why do we keep using it?](https://speakerdeck.com/asa1984/why-effect-ts-and-why-do-we-keep-using-it)
- Harbor's engineering blog (Nov 2025) expected to "write a lot of our own interop code, wiring every function call up into Effect's world", and observed that even a lightweight `Result` type is "a more 'global' change" with friction "at every bridge" between aware and unaware code — [Harbor: Why We Love Functional Programming but Don't Use Effect-TS](https://runharbor.com/blog/2025-11-24-why-we-dont-use-effect-ts)
- Where it leaks, by a practitioner who built a small CLI with it: "The platform layer is a commitment" — every file-touching function needs `FileSystem` and `Path` in its context, an overhead the author says is noticeable in a 500-line CLI. The same author's listed benefits (mock `FileSystem` layers, `Console.withConsole` capture, typed `AuthError`/`ConfigStoreError`) all come from code written in Effect, not from the edge — [Thomas Deconinck: Building a CLI with Effect-TS: 5 patterns from Termeeting (29 Jun 2026)](https://www.thomasdeconinck.fr/blog/2026-06-29-effect-ts-termeeting)
- Real-world evidence of deliberate containment: `mattpocock/sandcastle` depends on `@effect/cli` and the Effect 3 platform packages, and its `postbuild` script runs `scripts/check-public-types-effect-free.mjs` — [sandcastle package.json](https://github.com/mattpocock/sandcastle/blob/main/package.json)
- Kent C. Dodds's whole-codebase migration trial (Effect 4.1.x, Nov 2026) touched about 3,380 files and surfaced about 4,400 Effects that were never awaited and so never ran, a failure mode that plain `tsc` does not flag (Effect's language service does) — [Kody Blog: I gave Effect a real trial](https://kody.codes/blog/i-gave-effect-a-real-trial)

### Inferences
- Edge-only use is technically clean in one direction (Effect calling plain async code). The leak vectors are in the other direction: once a handler wants typed errors, test doubles, retries, config or logging "the Effect way", the function that does the work must return an `Effect`, and its callers follow.
- If Effect is confined to the entry point, the features listed in section 6 other than parsing, help, wizard and completions are largely unused. The decision then reduces to "is Effect CLI a better argument parser than Stricli/Optique/commander by enough to justify the costs in sections 3, 4 and 7".
- A silent-failure risk specific to mixed codebases: a forgotten `yield*`/run on an Effect value is not a TypeScript error; it needs the Effect language service or lint rules to catch.

### Gaps
- I did not fetch a dedicated Effect docs page on incremental adoption; the "incrementally adoptable" wording comes through a search summary and should be confirmed against the docs before quoting.
- No source measured how often edge-only Effect CLI projects later spread Effect inward.

## 2. Schema duplication with Zod 4

### Takeaway
Effect CLI's validation hook (`Flag.withSchema` / `Argument.withSchema`) takes Effect Schema, and Effect only documents Standard Schema interop outbound (Effect Schema exposed as Standard Schema). There is no documented way for Effect to accept a Zod schema, so a Zod 4 project that wants schema-validated flags inside the parser ends up with two validation libraries; the alternative is to let Effect CLI parse primitives and run Zod afterwards in plain code.

### Cited Findings
- `Schema.toStandardSchemaV1(schema)` "exposes an Effect schema through the Standard Schema V1 interface"; `["~standard"].vendor` is `"effect"`; validation is synchronous when possible and returns a Promise when an async transformation is involved; the schema must not require decoding services — [Effect v4 docs: Standard Schema](https://effect.website/docs/v4/schema/standard-schema)
- The same page documents only the outbound direction; it does not describe any API for accepting a Standard Schema (for example a Zod schema) as input — [Effect v4 docs: Standard Schema](https://effect.website/docs/v4/schema/standard-schema)
- The Effect 3 docs name the same function `Schema.standardSchemaV1`; the name changed to `toStandardSchemaV1` in v4 — [Effect v3 docs: Standard Schema](https://effect.website/docs/schema/standard-schema/)
- [LOCAL] In `effect` 4.2.1, `dist/Schema.d.ts` exports `toStandardSchemaV1` and `StandardSchemaV1FailureResult`; a grep for `fromStandardSchema` finds nothing in `Schema.d.ts` or in `dist/cli/*.d.ts`. The `Flag.withSchema` examples in `dist/cli/Flag.d.ts` all pass Effect Schema values.
- [LOCAL] The bundled Effect 4 CLI example comments: "Arguments and flags parse plain strings; use `withSchema` to validate or transform the parsed value with any schema", and then uses `Schema.String.pipe(Schema.check(...))` and `Schema.NonEmptyString`.
- Zod implements Standard Schema from 3.24.0 onward, as do Valibot and ArkType — [Standard Schema spec README](https://unpkg.com/@standard-schema/spec@1.0.0/README.md)
- A practitioner CLI used Effect Schema for everything at the boundary (config JSON, API responses, date arguments) rather than a second library — [Thomas Deconinck, Termeeting](https://www.thomasdeconinck.fr/blog/2026-06-29-effect-ts-termeeting)
- Coexistence happens in practice: `mattpocock/sandcastle` lists both `@effect/cli` (with `effect ^3.20.0`) and `zod ^4.4.3` as dependencies — [sandcastle package.json](https://github.com/mattpocock/sandcastle/blob/main/package.json)
- Kent C. Dodds's conclusion after rejecting Effect was to keep "zod at the edges" with async/await — [Kody Blog](https://kody.codes/blog/i-gave-effect-a-real-trial)

### Inferences
- With Effect confined to the entry point, the least-duplicating arrangement is: Effect CLI built-in primitives (`Flag.String`, `Flag.Int`, `Flag.Literals`, `Flag.Boolean`) for parsing, then Zod in the plain handler code for domain validation. Effect Schema is then imported only implicitly by the CLI module, not written by the developer.
- Anything richer inside the parser (custom formats, `Flag.FileSchema`, JSON flag payloads) pulls in hand-written Effect Schema, and two schema vocabularies coexist.
- The outbound adapter helps only if Effect Schema becomes the source of truth and other tools consume it; it does not help a Zod-first project.

### Gaps
- I found no official statement on whether an inbound Standard Schema adapter is planned. A search for `fromStandardSchema` returned nothing relevant.
- Not tested locally: whether a Zod schema can be adapted into `withSchema` through a hand-written `Schema.declare`/transform wrapper, and how error messages render in help output.

## 3. Dependency and size cost

### Takeaway
Effect 4 cut the package count and the minimal bundle, but not the footprint of a CLI: `effect` 4.2.1 alone is 79 MB unpacked, and a one-command CLI bundles to about 365 kB minified (126 kB gzip) versus about 39 kB for commander and 31 kB for Stricli. The Effect 3 set is worse on bundle (1.14 MB minified) and on package count (37 packages installed versus 14).

### Cited Findings
Official figures:
- Effect 4.0 release post: a minimal program is 7.1 kB on 4.x versus 35.6 kB on 3.x, "minified and gzipped", built "from identical source"; the core package has "zero runtime dependencies" — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40)
- InfoQ describes the 7.1 kB program as one "using Effect, Stream, and Schema" and reports that `@effect/platform`, `@effect/rpc` and `@effect/cluster` now live inside `effect`, with all `@effect/*` packages sharing one version — [InfoQ: Effect 4.0 release (Nov 2026)](https://infoq.com/news/2026/11/effect-4-0-release)
- The migration guide also states "A minimal Effect program bundles to 7.1 kB (minified + gzipped)" — [MIGRATION.md](https://raw.githubusercontent.com/Effect-TS/effect/main/MIGRATION.md); Stork.ai reports the migration guide as saying 6.3 kB and flags the discrepancy, and notes the launch figures "have not been independently reproduced" — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- Earlier beta-era material used a different baseline (roughly 70 kB in v3 to about 20 kB in v4 for Effect + Stream + Schema) — [Effect v4 beta recap](https://www.effect.website/blog/effect-v4beta-launch-to-may-recap)
- The Effect "Myths" page (version not stated; likely predates v4) gives "about 25 KB" gzipped as the minimum cost of the runtime plus commonly used functions — [Effect: Myths](https://effect.website/myths/)
- Independent data point on bundle growth: Kent C. Dodds measured about 168 kB gzip added per Cloudflare Worker that loads Effect 4.1.x, about 1.1 MB gzip across 11 Workers — [Kody Blog](https://kody.codes/blog/i-gave-effect-a-real-trial)

Local first-hand checks [LOCAL]:

| Package (registry `dist.unpackedSize`) | Size | Declared runtime deps |
|---|---|---|
| `effect` 4.2.1 | 79.0 MB (76 MB on disk; 902 `.js`, 1,942 `.ts`, 1,804 `.map` files) | none |
| `@effect/platform-node` 4.2.1 | 1.0 MB | `undici`, `@effect/platform-node-shared`; peers `effect`, `redis` |
| `effect` 3.22.6 | 26 MB on disk | not inspected (pnpm installed `fast-check`, `pure-rand`, `@standard-schema/spec` alongside it) |
| `@effect/cli` 0.77.2 | 2.15 MB | `ini`, `toml`, `yaml`; peers `effect`, `@effect/platform`, `@effect/printer`, `@effect/printer-ansi` |
| `@effect/platform` 0.97.2 | 19.9 MB | `msgpackr`, `multipasta`, `find-my-way-ts` |
| `@effect/printer` 0.51.0 | 1.04 MB | peers `effect`, `@effect/typeclass` |
| `@effect/printer-ansi` 0.51.0 | 0.27 MB | `@effect/printer` |
| `commander` 15.1.0 | 0.21 MB | none |
| `@stricli/core` 1.3.0 | 0.33 MB | none |
| `@optique/core` 1.4.0 | 4.1 MB | none listed |
| `zod` 4.6.7 | 6.1 MB | none |

- [LOCAL] Installed package count with pnpm defaults (auto-installed peers), excluding esbuild: **Effect 4 set** (`effect` + `@effect/platform-node`) = 14 packages: `effect`, `@effect/platform-node`, `@effect/platform-node-shared`, `undici`, `undici-types`, `ws`, `@types/ws`, `@types/node`, plus the `redis` peer and four `@redis/*` packages that pnpm pulled in automatically. **Effect 3 set** (the six packages named in the brief) = 37 packages, including `@effect/cluster`, `@effect/rpc`, `@effect/sql`, `@effect/workflow`, `@effect/experimental`, `@effect/typeclass`, `kubernetes-types`, `msgpackr` + native `msgpackr-extract`, `@parcel/watcher` + native binary, `fast-check`, `uuid`, `undici`, `ws`, `yaml`, `toml`, `ini`.
- [LOCAL] `node_modules/.pnpm` apparent size including about 11 MB of esbuild: Effect 4 set 101 MB; Effect 3 set 74 MB. The commander + zod + Stricli + Optique directory together was 24 MB including esbuild.
- [LOCAL] The Effect 3 install wanted to run build scripts for `@parcel/watcher` and `msgpackr-extract` (pnpm blocked them with `ERR_PNPM_IGNORED_BUILDS`); the Effect 4 install wanted none apart from esbuild.
- [LOCAL] Bundle of an identical one-command CLI (`greet <name> --shout --times N`), `esbuild --bundle --platform=node --format=esm --minify`:

| CLI | Minified bytes | gzip -9 bytes |
|---|---|---|
| `node:util` parseArgs, no validation | 364 | 291 |
| Stricli 1.3.0 | 30,588 | 10,116 |
| commander 15.1.0 | 39,494 | 11,363 |
| parseArgs + Zod 4.6.7 (`import * as z from "zod"`) | 92,886 | 26,826 |
| Effect 4.2.1 (`effect/cli` + `@effect/platform-node`) | 364,571 | 125,934 |
| Optique 1.4.0 (`@optique/core` + `@optique/run`) | 372,818 | 98,740 |
| Effect 3.22.6 (`@effect/cli` 0.77.2 set) | 1,143,961 | 356,364 |

### Inferences
- The headline "7.1 kB" describes a minimal program, not a CLI. The CLI module plus `NodeServices`/`NodeRuntime` came to about 126 kB gzip after tree-shaking, roughly 18 times that (local measurement), so the release-note number should not be used to estimate a CLI's size.
- Effect 4 did shrink a CLI bundle relative to Effect 3 by about 3.1x minified (1.14 MB to 0.36 MB, local), in the same direction as the official claim but a smaller ratio than the 5x quoted for the minimal program.
- "Zero runtime dependencies" is true of `effect` itself; a Node CLI following the official example also installs `@effect/platform-node`, which brings `undici` and a `redis` peer. With pnpm's peer auto-install that is 14 packages; with peer auto-install off it would be fewer.
- For an owner who prefers few runtime dependencies, Effect 4 is "one big dependency plus a platform adapter" rather than "many small ones"; Effect 3 is clearly "many".
- The Optique bundle figure is surprisingly large and may reflect my import choices; it should not be read as a careful Optique measurement.

### Gaps
- No packagephobia/bundlephobia figures were retrieved; sizes come from the npm registry and local disk.
- Not tested: whether an Effect 4 CLI can run without `@effect/platform-node` (for example by supplying its required services by hand), which would bring the install to a single zero-dependency package.
- I could not reconcile the 7.1 kB versus 6.3 kB figures; my fetch of MIGRATION.md returned 7.1 kB.

## 4. Startup time

### Takeaway
Unbundled, an Effect CLI is slow to start on Node 26 (about 570 ms for Effect 4 and 800 ms for Effect 3, against 33–48 ms for parseArgs, Stricli and commander). Bundling removes most of the gap: a bundled Effect 4 CLI starts in about 88 ms, roughly 45 ms slower than commander. I found no published benchmark of Effect CLI startup and no upstream issue about it.

### Cited Findings
- [LOCAL] Cold start, wall-clock, median of 40 runs after 3 warm-ups, each a fresh `node` process running `greet world --shout`:

| CLI | Unbundled (ESM from `node_modules`) | Bundled + minified (esbuild) |
|---|---|---|
| empty `.mjs` (Node baseline) | 28.6 ms | 28.9 ms |
| parseArgs, no validation | 33.1 ms | 33.9 ms |
| Stricli | 38.0 ms | 36.6 ms |
| commander | 48.4 ms | 42.5 ms |
| parseArgs + Zod 4 | 86.4 ms | 49.0 ms |
| Optique | 110.2 ms | 69.2 ms |
| Effect 4.2.1 | 572.1 ms | 87.9 ms |
| Effect 3.22.6 | 805.6 ms | 171.3 ms |

- [LOCAL] With `NODE_COMPILE_CACHE` set, Effect 4 unbundled dropped to 474 ms and bundled to 74.6 ms; commander bundled stayed at 43 ms.
- [LOCAL] Approximate ES-module load counts from `NODE_DEBUG=esm` output: Stricli 4, commander 28, Optique 110, parseArgs + Zod 194, Effect 4 about 986, Effect 3 about 1,782. The counting method is rough.
- A search of the `Effect-TS/effect` issue tracker for "cli startup", "cold start import time" and "startup time" returned no issues — [Effect-TS/effect issues](https://github.com/Effect-TS/effect/issues) (searched with `gh search issues` on 2026-12-10)
- The one Effect-related startup report found is in OpenCode: "perf: CLI commands hang on startup — full AppLayer init on 430MB database blocks every command" (opened 25 Jul 2026, auto-closed by a bot, no maintainer reply). The author attributes it to every command sharing a heavy layer that initialises 60+ services and eagerly imports 40+ migration files, and proposes lazy loading and splitting `AppLayer` into light and full variants. This is application layer design, not the CLI parser — [anomalyco/opencode issue 38837](https://github.com/anomalyco/opencode/issues/38837)
- On Cloudflare Workers, Kent C. Dodds measured platform startup CPU rising from 225 ms to 338 ms after a full migration to Effect 4.1.x — [Kody Blog](https://kody.codes/blog/i-gave-effect-a-real-trial)
- General Node CLI guidance (not Effect-specific): static top-level imports can push launch time above hundreds of milliseconds; lazy imports are the usual mitigation — [Pedro Piñera: Startup time in Node CLIs](https://pepicrft.me/blog/startup-time-in-node-clis/)
- The Effect team's own performance stance: "Adopt Effect and monitor actual performance rather than optimizing speculatively" — [Effect: Myths](https://effect.website/myths/)

### Inferences
- The unbundled cost is module loading (about a thousand files), so it applies to `tsx`/`node --experimental-strip-types` development runs and to any CLI published unbundled. A bundling step becomes effectively mandatory for an Effect CLI; it is optional for the lighter libraries.
- After bundling, the residual penalty against commander is about 45 ms on this machine (88 ms versus 43 ms): perceptible in tight shell loops or completion scripts, negligible for interactive use.
- The OpenCode report shows a second-order risk: Effect's Layer style makes it easy to build one application layer that every command pays for. That is avoidable, but it is a design discipline the lighter libraries do not require.

### Gaps
- No third-party benchmark of Effect CLI startup was found; the table above is a single-machine measurement of a trivial command.
- Not measured: Bun or a single-executable build, lazy subcommand loading in Effect CLI, or startup with real handlers.

## 5. Learning curve and readability

### Takeaway
Reports split along a consistent line: people who commit to Effect across a codebase describe it as coherent and productive once learned; people evaluating it for partial or small use describe an API large enough to feel like another language, with weeks of onboarding. I found two 2025–2026 write-ups of declining Effect after evaluation (one after a full trial migration) and none of a team removing it after long production use.

### Cited Findings
Negative or cautionary:
- Kent C. Dodds (24 Nov 2026, updated 30 Nov 2026): in 2024 he rejected Effect because it "feels like writing a completely different language". His 2026 trial on Effect 4.1.4–4.1.7 ran seven slice trials plus a one-day whole-codebase migration; Effect lost every scored trial (round 6: Promises + lint 7.67, XState 6.28, plain Promises 6.08, Effect 5.63), the migration needed about 5,900 type-error fixes, and type-checking (`effect:check`) took 176 seconds on 4 CPUs after parallelising. The PR was closed and the project kept async/await with helpers, lint rules and Zod. He states the result is evidence about coding agents, and "doesn't tell you what Effect is capable of in the hands of expert humans" — [Kody Blog: I gave Effect a real trial](https://kody.codes/blog/i-gave-effect-a-real-trial)
- Harbor (24 Nov 2025): "the Effect model is a significant departure from the way TypeScript is typically written"; they cite "the strange syntax", a young ecosystem with few Effect-native libraries, and hiring or training cost; "we don't use Effect-TS, and we don't have any plans to". They chose neverthrow, then ended that experiment too over bridge friction — [Harbor blog](https://runharbor.com/blog/2025-11-24-why-we-dont-use-effect-ts)
- Gabriel Anhaia: a team new to Effect "is going to spend real weeks" before code review stops being a teaching session; his opening anecdote has PR turnaround doubling two sprints after adoption; for many problems plain TypeScript "does the same job for a tenth of the cognitive load" — [DEV](https://dev.to/gabrielanhaia/effectts-vs-plain-typescript-when-the-algebraic-effects-earn-their-keep-2pb8)
- Stork.ai: adopting Effect "raises the learning curve significantly" and is "closer to adopting a new language than just another utility" — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- HN thread on Effect 4.0: artisin cites "the daunting scope and scale (even more so with v4)"; sibeliuss asks whether the concepts could be "distilled down" with "less concept density" — [HN item 49925812](https://news.ycombinator.com/item?id=49925812) (via [mirror](https://zeli.app/story/49925812.md))

Positive:
- Effect team: "You can start with 10–20 core functions and progressively add more"; "If async/await doesn't concern you, Effect's generator-based API shouldn't either" — [Effect: Myths](https://effect.website/myths/)
- HN thread: ruby14 says "I think this library gets somewhat maligned for being complex" and that in v4 they do not have to "wrestle with TypeScript's type system at all"; artisin, despite reservations, calls it "the safest and most elegant way to write TypeScript" for those who invest the time — [HN item 49925812](https://news.ycombinator.com/item?id=49925812)
- An HN commenter quoted by InfoQ: "I've been using the beta on three separate projects for quite a while now and it has been totally pain-free" — [InfoQ](https://infoq.com/news/2026/11/effect-4-0-release)
- Thoughtworks Technology Radar placed Effect in **Trial** (published 2 Apr 2025; no longer on the current edition): the team moved from fp-ts, found Effect's abstractions better suited to daily work, and saw no reason to go back to Promise/try-catch. Older source, flagged — [Thoughtworks Radar: Effect](https://www.thoughtworks.com/radar/languages-and-frameworks/effect)
- Kent C. Dodds, despite rejecting it: "Agents read Effect fine" and "Once you know Effect, the code reads fine"; Effect's rules found two bugs a careful blind hunt missed, and Schema decoding found two real bugs on main — [Kody Blog](https://kody.codes/blog/i-gave-effect-a-real-trial)
- HERP (talk of 28 Jul 2026, panel titled "the boundary between continuing and withdrawing from Effect-TS"): the team stays because "Effect-TS alone can cover a lot" (layers, typed errors, observability, retries); `Effect.gen()` is the most-used API in their repository — [Speaker Deck](https://speakerdeck.com/asa1984/why-effect-ts-and-why-do-we-keep-using-it)
- The Effect team is "investing heavily in language tooling and better support for coding agents"; the `effect` package ships `AGENTS.md`, `CLAUDE.md` and an `ai-docs` directory — [Effect 4.0 RC post](https://effect.website/blog/releases/effect/40-rc) and [LOCAL] listing of `node_modules/effect`

### Inferences
- For a solo owner of personal tools the "team onboarding" cost collapses to the owner's own learning time plus the re-learning cost each time a rarely touched tool is reopened. The sources address teams; none addresses this case directly.
- The CLI-definition surface itself (`Command.make`, `Flag.*`, `Argument.*`, `pipe`) is small and readable in the local example; the learning cost concentrates in what handlers do next (generators, error channel, Layers).
- Where code is mostly written by coding agents, the Dodds trial is the most relevant 2026 data point, and it went against Effect on Effect 4.1.x.

### Gaps
- No long-form "we removed Effect after N years in production" retrospective was found for 2025–2026 despite three differently phrased searches. Absence of evidence only.
- Reddit threads were not retrieved (search results did not surface them).
- The HERP deck text does not say whether withdrawal was seriously considered; the panel discussion itself was not available.

## 6. What it buys, and real CLIs built with it

### Takeaway
Effect CLI is the only option of those compared that bundles wizard mode, shell completions (bash, zsh, fish, PowerShell), a `--log-level` flag and unknown-subcommand suggestions as built-in global behaviour, and it sits on a runtime that supplies typed errors, Layer-based test doubles, retries/schedules, config, logging and tracing. Practitioners who built small CLIs with it single out typed argument definitions, boundary validation, and in-process testability as the features that mattered; retries mattered only where the tool polled a network API.

### Cited Findings
- [LOCAL] `--help` on a one-command Effect 4.2.1 CLI lists these global flags without any code written for them: `--help`, `--version`, `--wizard` ("Start wizard mode for a command"), `--completions <bash|zsh|fish|powershell|sh|pwsh>`, and `--log-level <all|trace|debug|info|warn|warning|error|fatal|none>`. `--completions bash` printed a static completion script. A missing required argument exits with code 1.
- [LOCAL] `effect/cli` in 4.2.1 contains the modules `Argument`, `CliConfig`, `CliError`, `CliOutput`, `Command`, `CommandSpec`, `Completions`, `Flag`, `GlobalFlag`, `HelpDoc`, `Param`, `Primitive`, `Prompt`, `TerminalCapabilities`; flag constructors include `String`, `Boolean`, `Int`, `Finite`, `Date`, `Literals`, `Path`, `File`, `Directory`, `Redacted`, `FileText`, `FileParse`, `FileSchema`, `KeyValuePair`.
- The Effect team positions the library for "production TypeScript with integrated telemetry, error handling, and dependency injection" — [Effect: Myths](https://effect.website/myths/)
- The v4 docs have dedicated sections for Configuration and for Observability (Logging, Metrics, Tracing) — [Effect v4 docs](https://effect.website/docs/v4/getting-started/)
- What mattered in a small real CLI (Termeeting, a Google Calendar CLI; Effect 3-era packages with `@effect/platform-bun`): (1) typed commands — renaming an option made the compiler flag every affected handler; (2) Schema at the boundary caught malformed API responses and corrupted token files; (3) `Effect.retry` + `Schedule.spaced` for OAuth device-flow polling; (4) `FileSystem`/`Path` as injectable services so tests use mock layers instead of temp directories; (5) `Console` as a service so tests capture output and assert on the error channel instead of `process.exit`. Conclusion: the author would use Effect for CLI tools again — [Thomas Deconinck, 29 Jun 2026](https://www.thomasdeconinck.fr/blog/2026-06-29-effect-ts-termeeting)
- Where independent practitioners say Effect earns its keep in general: structured concurrency, typed error channels, retry and timeout as reusable values, schema-first design, and Layer DI where a missing binding is a compile error. The same author says small services and scripts do not need it: "A 2,000-line API that fronts one database and three external services does not need fibers" — [DEV: Gabriel Anhaia](https://dev.to/gabrielanhaia/effectts-vs-plain-typescript-when-the-algebraic-effects-earn-their-keep-2pb8)
- An open feature request shows a current rough edge: "`effect/cli`: show `withDefault` values in --help output" (opened 8 Dec 2026) — [Effect-TS/effect issue 11758](https://github.com/Effect-TS/effect/issues/11758)

Real open-source CLIs using Effect CLI (found by GitHub code search on 2026-12-10; star counts from the GitHub API the same day; I confirmed the dependency or import, not how deeply each uses Effect):
- `mattpocock/sandcastle` (about 9,500 stars) — `@effect/cli` ^0.74 on Effect 3, alongside Zod 4; `src/cli.ts`; enforces Effect-free public types — [repo](https://github.com/mattpocock/sandcastle)
- `mattpocock/ai-hero-cli` (161 stars) — `@effect/cli` in `package.json` — [repo](https://github.com/mattpocock/ai-hero-cli)
- `tim-smart/lalph` (137 stars) — imports `effect/cli` (Effect 4) in `src/cli.ts` — [repo](https://github.com/tim-smart/lalph)
- `alchemy-run/alchemy` (about 2,400 stars, "Infrastructure as Effects"; linked from the Effect 4.0 release post) — `effect/cli` references in `packages/alchemy/src/Cli/main.ts` — [repo](https://github.com/alchemy-run/alchemy)
- `anomalyco/opencode` (about 232,000 stars) — `effect/cli` references under `packages/cli/src/framework/` — [repo](https://github.com/anomalyco/opencode)
- `pingdotgg/t3code` (about 95,600 stars) — `effect/cli` references in `apps/server/src/cli/server.ts` — [repo](https://github.com/pingdotgg/t3code)
- `founded-labs/react-native-reusables` (about 8,750 stars) — `@effect/cli` in `apps/cli/package.json` — [repo](https://github.com/founded-labs/react-native-reusables)
- `mattrax/Mattrax` (128 stars) — `effect/cli` in `apps/cli/src/cli.ts` — [repo](https://github.com/mattrax/Mattrax)
- `Effect-TS/language-service` (438 stars) — `@effect/cli` in its v3 harness package — [repo](https://github.com/Effect-TS/language-service)
- `DCKT/termeeting` — the CLI described in the Deconinck post — [repo](https://github.com/DCKT/termeeting)
- Smaller examples: `juliusmarminge/gh-file-drop` ([repo](https://github.com/juliusmarminge/gh-file-drop)), `axeelz/cloudflare-maintenance-page-cli` ([repo](https://github.com/axeelz/cloudflare-maintenance-page-cli)), `nodecg/nodecg` ([repo](https://github.com/nodecg/nodecg)), `garden-co/classic-jazz` `packages/jazz-run` ([repo](https://github.com/garden-co/classic-jazz))

### Inferences
- Sorting the feature list by relevance to a small personal tool, based on the one detailed small-CLI report plus the general essays: high — typed flags/args, generated help, completions, wizard, in-process testability via `Console`/`FileSystem` services; medium — typed errors, config from env; situational — retries/schedules (only if the tool calls flaky network services); low — fibers/concurrency, telemetry, metrics.
- This matches the owner's existing written decision that Effect pays off "for many retried, resource-holding service calls": the features unique to the Effect runtime are the ones a typical small CLI uses least, while the features a small CLI uses most (typed parsing, help, completions) are also offered by lighter libraries to varying degrees.
- Most of the larger real-world users (opencode, t3code, alchemy, lalph) are applications that use Effect throughout, not projects that adopted Effect only for the CLI. Sandcastle is the clearest example of Effect kept behind an Effect-free public surface.

### Gaps
- I did not compare feature-by-feature against Stricli, Optique and commander documentation (completions, prompts, typed handlers); the "lacks" side of the comparison rests on the brief's framing and on what Effect CLI provides, and should be cross-checked with the notes of whoever covered those libraries.
- No source ranks these features specifically for small personal tools; the ranking above is an inference.
- OpenCode's repository also has a `packages/cli-rs/parity` directory that references the Effect CLI framework; I did not investigate what that implies about its direction.

## 7. Stability risk

### Takeaway
The runtime core is on a three-year LTS line, but the CLI module is explicitly tagged `@stability unstable` in Effect 4.2.1, which by the project's own definition permits breaking changes in minor releases; minors have shipped about monthly since 4.0. Staying on Effect 3 instead means building on `@effect/cli`, which has no Effect 4 release. Exact pins would fall behind quickly: 18 stable 4.x releases shipped in the first ten weeks.

### Cited Findings
Versioning and stability policy:
- "`@stability unstable` means an API may receive new features in patch releases and breaking changes in minor releases." Moving a module out of the `unstable` path does not stabilise its APIs, and "There are no compatibility exports for the old paths" — [MIGRATION.md](https://raw.githubusercontent.com/Effect-TS/effect/main/MIGRATION.md)
- The release post says modules tagged `@stability unstable` or `@stability experimental` "may change in minor or patch releases", with a plan to promote them to stable after production feedback — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40)
- [LOCAL] In `effect` 4.2.1 the CLI is imported from `effect/cli` (the `exports` map has `./cli`; there is no `dist/unstable` directory), and every stability tag in `dist/cli/*.d.ts` is `@stability unstable` (531 occurrences, none stable or experimental). For comparison `Effect.d.ts` + `Schema.d.ts` carry 997 `stable`, 198 `unstable` and 51 `experimental` tags.
- Secondary sources written during the beta describe the path as `effect/unstable/cli` — [skills.rest: effect-v4-cli](https://skills.rest/skill/effect-v4-cli); this conflicts with the installed 4.2.1 layout and is consistent with the migration guide's note that modules moved out of the `unstable` path without becoming stable.
- Stork.ai lists AI/CLI, cluster, HTTP, RPC and SQL as still unstable, where "breaking changes can still land in minor releases" — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- InfoQ reports that the team's "First Week" post admitted several modules intended to be unstable had shipped in 4.0.0 without a `@stability` tag; patches added the tags so every exported API now declares its stability — [InfoQ](https://infoq.com/news/2026/11/effect-4-0-release)
- LTS: bug fixes for 4.x until September 2029 or one year after 5.0, whichever is later; security fixes until September 2029 or two years after 5.0; "Support lasts at least three years"; a full policy was promised in a follow-up post — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40). [LOCAL] The packaged README says: "Effect 4.x is a long-term support (LTS) release, with at least three years of bug and security fixes."
- "All Effect ecosystem packages now share a single version number and are released together" — [MIGRATION.md](https://raw.githubusercontent.com/Effect-TS/effect/main/MIGRATION.md)
- Requirements: TypeScript 5.9 or newer, TypeScript 7 recommended — [effect README](https://cdn.jsdelivr.net/npm/effect@4.0.6/README.md) and [LOCAL] README in 4.2.1.

Scale of the 3 to 4 migration:
- Described as "a major release with structural and organizational changes across the ecosystem" with the core programming model unchanged; per-topic guides cover services (`Context.Tag` to `Context.Service`), Cause, error handling, forking, layer memoisation, FiberRef, Runtime, Scope, equality, and Schema — [MIGRATION.md](https://raw.githubusercontent.com/Effect-TS/effect/main/MIGRATION.md)
- Other renames reported: `Either` becomes `Result`, the `Runtime` module is removed; Schema saw "extensive rework" and should be planned as "extra work" — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- No codemod is offered; the team says the migration guide given to a coding agent "should do most of the work on its own" — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40); the RC post says the instructions are meant to enable "a near-fully automated migration" — [Effect 4.0 RC post](https://effect.website/blog/releases/effect/40-rc)
- [LOCAL] The CLI API itself changed shape between majors: Effect 3 uses `Args.text({ name })`, `Options.boolean(...)`, `Options.integer(...)`, `NodeContext.layer`, and `Command.run(cmd, {...})(process.argv)`; Effect 4 uses `Argument.String(...)`, `Flag.Boolean(...)`, `Flag.Int(...)`, `NodeServices.layer`, and `Command.run(cmd, { version })`. My own first attempt used `Flag.Integer` and failed at runtime.
- [LOCAL] `@effect/cli` 0.77.2 peers on `effect ^3.22.2` and has only `latest` and `snapshot` dist-tags (no 4.x, beta or rc); registry `time.modified` is 2026-09-18. Effect 3 itself is still receiving releases (3.22.6 on 2026-12-02).
- A Val Town engineer said the team had not moved to the v4 beta because they use deprecated APIs such as `Runtime` and avoid betas in production — [InfoQ: Effect v4 beta (Apr 2026)](https://infoq.com/news/2026/04/effect-v4-beta/)

Release cadence [LOCAL, from `npm view effect time`]:
- 4.0.0 published 2026-10-01T03:11Z; 18 stable 4.x releases between then and 4.2.1 on 2026-12-06 (about one every four days). Minors: 4.0 on 2026-10-01, 4.1.0 on 2026-10-29, 4.2.0 on 2026-12-02.
- 116 `4.0.0-beta`/`rc` pre-releases, the first beta on 2026-02-18.
- Effect 3.x: 106 stable releases in 2025 and 21 in 2026. 3.0.0 was published 2024-04-16, so 3.x was the current major for about 29 months.
- Date conflict: InfoQ gives 30 September 2026 for 4.0 (consistent with the UTC timestamp in US time zones) and 20 October 2026 for 4.1; the registry shows 4.1.0 on 29 October 2026 — [InfoQ](https://infoq.com/news/2026/11/effect-4-0-release)

Governance and funding:
- Effect is MIT-licensed, in the `Effect-TS` GitHub organisation, with about 17,900 stars and 284 open issues on 2026-12-10 — [Effect-TS/effect](https://github.com/Effect-TS/effect)
- Effectful Technologies is led by Michael Arnaldi, "creator of Effect and founder of Effectful". Amplify Partners announced its seed investment on 16 April 2024 (amount not stated, no co-investors named) and described a roadmap of commercial offerings, starting with Effect Cluster and durable workflows — [Amplify Partners: Effectful](https://amplifypartners.com/blog-posts/effectful)
- Adoption signals from the team: 43.9 million weekly npm downloads across the ecosystem at 4.0 launch, 4.x at 56% and 3.x at 44% — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40); Stork.ai notes that figure includes beta and RC tags across the ecosystem and that stable 4.0 saw about 150,000 downloads on its first day — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- Production users named by the team include OpenRouter, Warp, Polar, Salesforce DevTools and Vercel Domains — [Effect 2025 Year in Review](https://effect.website/blog/effect-2025-year-in-review)

### Inferences
- The LTS promise protects the part of Effect an edge-only adopter uses least (the stable core) and does not cover the part they use most (the CLI module, tagged unstable). Under the published definition a `4.x` to `4.(x+1)` bump may break CLI code, and that has been a roughly monthly event.
- With exact pins, staying current means a bump about every four days; a realistic policy is to bump per minor (monthly) and read the changelog for `effect/cli`.
- Choosing Effect 3 + `@effect/cli` today means starting on the previous major with a CLI API that differs from the v4 one, so a later move is a rewrite of the CLI definitions, not a version bump.
- Bus-factor profile: a single venture-backed company with a seed round disclosed in 2024, an MIT licence, and a commercial roadmap aimed at cluster/workflow products rather than the CLI module. No information was found on later funding.

### Gaps
- The follow-up post with the full LTS/versioning policy and the "First Week" post were not found directly; details come from the release post, the README and InfoQ.
- No funding amount, later rounds, board composition or formal governance document was found.
- No stated timeline for promoting `effect/cli` to stable was found.
- I did not determine how long Effect 3.x will continue to receive fixes.

## 8. Who should and should not choose it

### Takeaway
The Effect team does not publish "who should not use it" guidance; it frames Effect as an application-level framework for production systems that can be learned incrementally. Independent practitioners draw the line at commitment: choose it for a whole service or a defensible retry/concurrency-heavy seam, and skip it for small apps and scripts not fully committed to the model. The one detailed small-CLI report is positive, from an author who wrote the whole tool in Effect.

### Cited Findings
Effect team:
- Effect "suits production TypeScript with integrated telemetry, error handling, and dependency injection" and is "an app-level coordination library rather than a low-level operation wrapper"; the page gives no explicit guidance on who should avoid it — [Effect: Myths](https://effect.website/myths/)
- Effect "runs in production at companies of all sizes, including large enterprises" — [Effect 4.0 release post](https://effect.website/blog/releases/effect/40)
- Learning can start with "10–20 core functions" — [Effect: Myths](https://effect.website/myths/)

Independent, in favour under conditions:
- "Pick it on purpose, at a boundary you can defend"; good fits are structured concurrency, typed error channels, reusable retry/timeout, schema-first design, and Layer DI — [DEV: Gabriel Anhaia](https://dev.to/gabrielanhaia/effectts-vs-plain-typescript-when-the-algebraic-effects-earn-their-keep-2pb8)
- Consider it for backend systems suffering from hidden failure modes, or where Effect code already exists — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- A CLI author who used it end to end would do so again, while noting the platform-layer overhead is "justified mainly at larger sizes" than a 500-line CLI — [Thomas Deconinck](https://www.thomasdeconinck.fr/blog/2026-06-29-effect-ts-termeeting)
- HN commenter ruby14: "someone working in .NET/C# would be feel right at home" — [HN item 49925812](https://news.ycombinator.com/item?id=49925812)
- Thoughtworks Radar, Trial ring (Apr 2025, older, no longer on the current edition) — [Thoughtworks Radar](https://www.thoughtworks.com/radar/languages-and-frameworks/effect)

Independent, against:
- Small applications not fully committed to the Effect model should skip it; partial adoption gains little of the promised type safety and adds complexity — [Stork.ai](https://www.stork.ai/blog/effect-40-is-powerfuland-riskier-than-it-looks)
- Small services and scripts, library public APIs, and teams without time to learn it are listed as poor fits — [DEV: Gabriel Anhaia](https://dev.to/gabrielanhaia/effectts-vs-plain-typescript-when-the-algebraic-effects-earn-their-keep-2pb8)
- Teams concerned about hiring, interop code and readability for developers used to ordinary TypeScript — [Harbor blog](https://runharbor.com/blog/2025-11-24-why-we-dont-use-effect-ts)
- Codebases written and reviewed mainly by coding agents, on current evidence: "agents currently write and review plain async/await better than Effect" is the author's stated reason for closing the migration — [Kody Blog](https://kody.codes/blog/i-gave-effect-a-real-trial)
- HN commenter sibeliuss finds it hard to see why one would introduce it given how functional JavaScript already is — [HN item 49925812](https://news.ycombinator.com/item?id=49925812)

### Inferences
Mapping the evidence onto the target context (personal CLIs, Node 26, pnpm, TypeScript 7 strict, Zod 4, Vitest, ESM, exact pins, few runtime dependencies):

- **Points in favour.** Effect 4 is ESM, recommends TypeScript 7, and is a single zero-dependency core package. Wizard mode, completions and `--log-level` come free. If a tool makes many retried, resource-holding service calls, the owner's existing decision already says Effect pays off there, and then using its CLI module costs little extra. Testing handlers in-process with mock services fits a Vitest workflow.
- **Points against.** For edge-only use the measured costs are: a bundle about 9 times commander's (365 kB versus 39 kB minified), unbundled startup above half a second, a mandatory bundling step, an install of 79 MB for `effect` alone, a second schema vocabulary next to Zod 4 with no inbound Standard Schema adapter, and a CLI module tagged unstable with roughly monthly minors against an exact-pin policy. None of the independent sources recommends adopting Effect for a small tool that will not otherwise be written in Effect.
- **A consistent reading of both sides.** Effect CLI is a reasonable choice for a CLI that is, or will become, an Effect program. It is hard to justify as "just the argument parser" for a tool whose handlers are plain async TypeScript, because the costs are paid in full while most of the benefits go unused. This is an inference from the sources above, not a statement any single source makes about CLIs.

### Gaps
- No Effect team statement was found about using `effect/cli` standalone in a non-Effect project, either encouraging or discouraging it.
- No Effect Days talk on CLI adoption was located in this pass.
- No practitioner source compared Effect CLI directly with Stricli or Optique for a small tool.
