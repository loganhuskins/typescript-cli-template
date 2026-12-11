# Established TypeScript/JavaScript CLI frameworks and argument parsers (state on 2026-12-10)

Method notes for the report writer:

- Versions, publish dates, dependencies, engines and maintainers were read from the npm registry JSON (`https://registry.npmjs.org/<pkg>`) on 2026-12-10. Weekly downloads are from `https://api.npmjs.org/downloads/point/last-week/<pkg>` for the week 2026-12-03 to 2026-12-09. Stars and open-issue counts are from the GitHub REST API on 2026-12-10.
- "Local type-check" means a first-hand test I ran on 2026-12-10: every library below installed at its `latest` tag with `typescript@7.0.2`, `@types/node@26.6.11`, `zod@4.6.7`, Node v26.12.0, and a tsconfig with `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `module: nodenext`, `skipLibCheck: false`. One small command per library, with exact-type assertions on every argument and flag. There is no URL for this test; the scratch project is at `/tmp/claude-1000/s/528497809089/scratchpad/tc` (session-scoped, may be cleaned up). It is one sample command per library, not an exhaustive typing audit.
- Libraries covered: commander + @commander-js/extra-typings, yargs, cac, citty, cleye + type-flag, meow, sade, Clipanion, cmd-ts, @oclif/core, `node:util` `parseArgs`, plus Stricli (`@stricli/core`, added as an established strongly typed option). Newer libraries (Optique, Gunshi, incur, Crust, trpc-cli, @effect/cli, brocli) are listed only briefly under "Maintenance"; they are outside the "established" scope and I did not research them in depth.

## Type safety: are argument, flag and positional types inferred end to end, and does it hold under strict TypeScript 7?

### Takeaway
Under TypeScript 7.0.2 with `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`, commander + extra-typings, cleye/type-flag, cmd-ts, Clipanion, yargs (via `@types/yargs`), Stricli and `parseArgs` all inferred required/optional/default/variadic types correctly in my sample; cac and sade hand the handler `any`, and citty, meow and oclif have specific gaps (unknown keys not rejected, `choices`/`options` not narrowed). Stricli 1.3.0's own `.d.ts` fails to compile under `exactOptionalPropertyTypes` unless `skipLibCheck` is on. No project publishes an explicit TypeScript 7 / tsgo compatibility statement.

### Cited Findings

Commander + @commander-js/extra-typings
- extra-typings "offers TypeScript typings for `commander` which infer strong types for all the parameters of the action handler, including the options" and `.opts()`; requires TypeScript 5.0+; it is typings only, the runtime is commander — [extra-typings README](https://github.com/commander-js/extra-typings#readme)
- Documented limitations: "the generics lead to some noisy types visible in editor and errors"; subclasses of `Command`/`Option`/`Argument` need code changes; inference only works when options are chained in the same expression as the declaration (`const program = new Command(); program.option(...)` gives a "dumb type") — [extra-typings README, Limitations and Usage tips](https://github.com/commander-js/extra-typings#limitations)
- Since 13.0.0 it infers narrow types for `.choices()` without `as const`, and strongly types `.optsWithGlobals()` — [extra-typings CHANGELOG 13.0.0](https://github.com/commander-js/extra-typings/blob/main/CHANGELOG.md)
- Plain `commander` (without extra-typings) does not infer option types; the commander README's TypeScript section points to extra-typings for inference — [commander README, TypeScript](https://github.com/tj/commander.js#typescript)
- Local type-check (no URL): `<file>` → `string`, `[out]` → `string | undefined`, `[rest...]` → `string[]`, `requiredOption` with a `parseInt` parser → `number`, `--name <s>` → `string | undefined`, option with default → `string`, `--tag <t...>` → `string[] | undefined`, `--verbose` → `true | undefined`, `new Option().choices(['a','b']).makeOptionMandatory()` → `'a' | 'b'`. All exact, zero errors, no casts.
- Both repos have a closed Dependabot PR "Bump typescript from 6.0.3 to 7.0.2" dated 2026-08-01 (merge status not checked) — [commander #2570](https://github.com/tj/commander.js/pull/2570), [extra-typings #197](https://github.com/commander-js/extra-typings/pull/197)

yargs
- yargs 18.2.1 ships no type declarations for its main entry: the `exports` map has `types` only for `./browser`, and the tarball's only `.d.ts` is `browser.d.ts` — [npm registry: yargs](https://registry.npmjs.org/yargs), [jsDelivr file list for yargs@18.2.1](https://data.jsdelivr.com/v1/packages/npm/yargs@18.2.1?structure=flat)
- Types therefore come from DefinitelyTyped: `@types/yargs` latest is 17.0.35 (published 2025-11-14), i.e. a 17.x typing for an 18.x runtime — [npm registry: @types/yargs](https://registry.npmjs.org/@types/yargs)
- The official docs say "The TypeScript definitions take into account yargs' `type` key and the presence of `demandOption`/`default`", and that `.parse()` returns a union of the args and a `Promise` of them because the typings cannot know whether a command is async; the sample tsconfig in that doc is still `"module": "CommonJS"` — [yargs docs/typescript.md](https://github.com/yargs/yargs/blob/main/docs/typescript.md)
- The inferred `argv` type includes `[x: string]: unknown`, so misspelled flag names are not compile errors — [yargs docs/typescript.md](https://github.com/yargs/yargs/blob/main/docs/typescript.md)
- Open typing issue since 2023: "Type for args not set properly when using default command ($0)" — [yargs #2292](https://github.com/yargs/yargs/issues/2292)
- Local type-check (no URL): with `.options({...}).strict().parseAsync()`, `demandOption` number → `number`, optional string → `string | undefined`, `choices` with `as const` + default → `'a' | 'b'`, `array: true` → `string[] | undefined`, `argv._` → `(string | number)[]`. Zero errors, but only with `as const` on `choices`.

cac
- The published types declare `action(callback: (...args: any[]) => any): this` and options as `{ [k: string]: any }` — [cac@7.1.1 dist/index.d.ts](https://cdn.jsdelivr.net/npm/cac@7.1.1/dist/index.d.ts), [cac README, command.action](https://github.com/cacjs/cac#commandactioncallback)
- Local type-check (no URL): handler parameters for `build <entry> [...files]` with `--port <n>` are `[any, any, any]`. No inference at all.

citty
- `defineCommand` is described as a "Type helper for defining commands"; arg types are `positional`, `string`, `boolean`, `enum` — [citty README](https://github.com/unjs/citty#readme)
- The published 0.2.2 types define `ArgType = "boolean" | "string" | "enum" | "positional" | undefined` (no `number` type) and intersect parsed args with `Record<string, string | number | boolean | string[]>` — [citty@0.2.2 dist/index.d.mts](https://cdn.jsdelivr.net/npm/citty@0.2.2/dist/index.d.mts)
- 0.2.0 shipped "Parsed optionals and enum type safety" as a breaking change — [citty v0.2.0 release](https://github.com/unjs/citty/releases/tag/v0.2.0)
- Open issues: variadic flags/positionals are not supported ([#258](https://github.com/unjs/citty/issues/258), [#115](https://github.com/unjs/citty/issues/115)), positional enums ([#251](https://github.com/unjs/citty/issues/251)), "Incorrect types on the arguments" ([#244](https://github.com/unjs/citty/issues/244)), validators ([#103](https://github.com/unjs/citty/issues/103), [#84](https://github.com/unjs/citty/issues/84))
- Local type-check (no URL): required positional → `string`, optional positional → `string | undefined`, required string → `string`, enum with default → `'a' | 'b'`, boolean → `boolean | undefined`, `args._` → `string[]`. But a misspelled key (`args.typo`) type-checks as `string | number | boolean | string[] | undefined` because of the index signature, so typos are not caught.

cleye and type-flag
- cleye "handles argv parsing to give you strongly typed parameters + flags" — [cleye README](https://github.com/privatenumber/cleye#readme)
- Flag types are JS constructors or functions (`String`, `Number`, `Boolean`, `[String]` for arrays, custom functions), and since 2.7.0 a Standard Schema can be the flag type with the flag type inferred from the schema output — [cleye README, Standard Schema validation](https://github.com/privatenumber/cleye#standard-schema-validation), [cleye v2.7.0 release](https://github.com/privatenumber/cleye/releases/tag/v2.7.0)
- Local type-check (no URL): parameters `['<file>', '[out]', '[rest...]']` → `argv._.file: string`, `argv._.out: string | undefined`, `argv._.rest: string[]` (parsed from the string literals); `{ type: Number, default: 3000 }` → `number`; `String` → `string | undefined`; `[String]` → `string[]`; `{ type: z.enum(['a','b']) }` → `'a' | 'b' | undefined`; `z.coerce.number().int()` → `number | undefined`. All exact, zero errors, with Zod 4.6.7.
- type-flag has an open Renovate PR "update dependency typescript to v6" (opened 2026-03-23), so the project itself was not yet building on TS 6/7 at that point — [type-flag #54](https://github.com/privatenumber/type-flag/pull/54)

meow
- Flags take `type`, `choices`, `default`, `shortFlag`, `isRequired`, `isMultiple`; 14.1.0 exported `AnyFlag`/`AnyFlags` types — [meow README](https://github.com/sindresorhus/meow#readme), [meow v14.1.0 release](https://github.com/sindresorhus/meow/releases/tag/v14.1.0)
- Local type-check (no URL): `isRequired` number → `number`, optional string → `string | undefined`, `isMultiple` → `string[] | undefined`, `cli.input` → `string[]`. Gaps: `choices: ['a','b']` is typed `string`, not the union; an undeclared flag (`cli.flags.typo`) is `unknown` rather than an error; positionals are an untyped `string[]`.

sade
- The bundled `index.d.ts` declares `type Handler = (...args: any[]) => any` — [sade@1.8.1 index.d.ts](https://cdn.jsdelivr.net/npm/sade@1.8.1/index.d.ts)
- Local type-check (no URL): handler parameters are `[any, any]`.

Clipanion
- "Options are defined as regular class properties, annotated by the helpers provided in the `Option` namespace. If you use TypeScript, all property types will then be properly inferred with no extra work required" — [clipanion README](https://github.com/arcanis/clipanion#overview)
- Validators from Typanion coerce and narrow the static type (`Option.String({validator: t.isNumber()})` is a `number`) — [clipanion docs, Command Validation](https://mael.dev/clipanion/docs/validation)
- Local type-check (no URL) on `4.0.0-rc.4`: `Option.String()` → `string`, `{required: false}` → `string | undefined`, `Option.Rest()` → `string[]`, `--port` with `required: true` + `t.isNumber()` → `number`, `Option.String('--name')` → `string | undefined`, default + `t.isEnum(['a','b'] as const)` → `'a' | 'b'`, `Option.Array` → `string[] | undefined`, `Option.Boolean('--verbose', false)` → `boolean`. Zero errors.

cmd-ts
- "A type-driven command line argument parser"; each arg is a parser with a `Type<From, To>` decoder, and `handler(args)` receives the decoded types — [cmd-ts README](https://github.com/Schniz/cmd-ts#readme)
- Local type-check (no URL): `positional({type: string})` → `string`, `option({type: number})` → `number`, `optional(string)` → `string | undefined`, `oneOf(['a','b'] as const)` with `defaultValue` → `'a' | 'b'`, `multioption({type: array(string)})` → `string[]`, `flag` → `boolean`, `restPositionals` → `string[]`. Zero errors.

@oclif/core
- Flags and args are static properties built with `Flags.*` / `Args.*`; values are read with `const {args, flags} = await this.parse(MyCommand)`; `options` restricts a flag to a discrete set; `Flags.custom<T>()` builds typed custom flags — [oclif docs: Flags](https://oclif.io/docs/flags)
- A build failure with `exactOptionalPropertyTypes` was reported in February 2024 and is closed — [oclif/core #960](https://github.com/oclif/core/issues/960)
- oclif/core upgraded its own build to TypeScript 6 in August 2026 — [oclif/core #1641](https://github.com/oclif/core/pull/1641)
- Local type-check (no URL) on 5.1.17: `Flags.integer({required: true})` → `number`, `Flags.string()` → `string | undefined`, `multiple: true` → `string[] | undefined`, `Flags.boolean()` → `boolean`, required arg → `string`. Gap: `Flags.string({options: ['a','b'] as const, default: 'a'})` is typed `string`; the union only appears with `Flags.option({options: [...] as const})()`. Library `.d.ts` compiled cleanly with `skipLibCheck: false`.

`node:util` `parseArgs`
- Options support only `type: 'boolean' | 'string'`, plus `multiple`, `short`, `default`; returns `values`, `positionals` (a `string[]`) and optional `tokens`; `strict` defaults to `true` — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)
- Local type-check (no URL) with `@types/node@26.6.11`: string option → `string | undefined`, boolean with default → `boolean`, `multiple: true` → `string[] | undefined`, string with default → `string`, `positionals` → `string[]`. Passing `values` to a Zod 4 `z.object` with `z.coerce.number()`, `z.enum`, `z.array().default([])` produced the exact output type. Zero errors, no casts.

Stricli
- "Stricli infers the shape of parameter definitions from the TypeScript types used in the implementation" (types flow from the function signature to the flag spec, the reverse of the other libraries) — [Stricli docs: Argument Parsing](https://bloomberg.github.io/stricli/docs/features/argument-parsing)
- Local type-check (no URL) on 1.3.0: a flag spec that omits a flag declared in the function's type is a compile error (verified with `@ts-expect-error`). But with `exactOptionalPropertyTypes: true` and `skipLibCheck: false`, the library's own `dist/index.d.ts` raises two `TS2430` errors (`OptionalBooleanFlagParameter` and `OptionalParsedFlagParameter` incorrectly extend their base interfaces); with `skipLibCheck: true` there are none.

### Inferences
- For a template that forbids `as`/`any`, cac and sade are disqualified on typing alone; meow and citty are weak for anything beyond simple flags (no typed positionals in meow, no variadics or numbers in citty).
- Commander's typing story depends on a second package whose version must track commander's major.minor, and on always chaining; an agent that writes the non-chained form silently loses types rather than getting an error.
- yargs' typing rests on a community `@types` package one major behind the runtime; it worked in my sample but nothing guarantees 18.x API changes are reflected.
- The Stricli `.d.ts` errors only matter if the template sets `skipLibCheck: false`; most templates set it to `true`, but it is a real strictness gap.
- Since every library compiled its sample under TypeScript 7.0.2, TS 7 itself does not appear to be a blocker for any of them.

### Gaps
- No project documents TypeScript 6/7 or tsgo support explicitly; I found only dev-dependency bump PRs. I could not search issue trackers exhaustively (GitHub search rate limit), so open TS 7-specific bugs may exist.
- I did not test `tsgo`-specific behaviour separately from `typescript@7.0.2`'s `tsc`, nor deeper cases (global/inherited options, nested subcommand typing, mutually exclusive flags).
- citty issue #244 ("Incorrect types on the arguments") was not read in detail.

## Schema integration: can Zod 4, Valibot, ArkType or any Standard Schema validator be used?

### Takeaway
Among the established libraries only cleye/type-flag accept a Standard Schema natively as a flag type (since cleye 2.7.0 and type-flag 4.5.0, mid-2026). Everything else needs a manual pattern: parse first, then call `schema.parse` on the result or inside a per-option parser callback.

### Cited Findings
- cleye: "A Standard Schema (Zod, Valibot, ArkType, and others) can be used directly as a flag type. Cleye validates the value, infers the flag type from the schema output". Caveats listed: wrap in an array (`[z.string()]`) instead of `z.array`, set the flag's `default` rather than the schema's `.default()` "because the schema only runs when the flag is present", and "Schemas must be synchronous" — [cleye README, Standard Schema validation](https://github.com/privatenumber/cleye#standard-schema-validation)
- type-flag added "support Standard Schema as flag types" on 2026-06-14, with a follow-up bug fix on 2026-09-19 (schema members were read as flag aliases) — [type-flag #66](https://github.com/privatenumber/type-flag/pull/66), [type-flag #87](https://github.com/privatenumber/type-flag/issues/87)
- Stricli does not integrate a validator; its docs show Zod used manually inside the command function for cross-flag validation and say Stricli "does not provide built-in support for this use case" — [Stricli docs: Out of Scope](https://bloomberg.github.io/stricli/docs/features/out-of-scope)
- Clipanion integrates only its sibling library: "Clipanion provides an automatic (and optional) integration with Typanion" — [clipanion docs, Command Validation](https://mael.dev/clipanion/docs/validation)
- cmd-ts uses its own `Type<From, To>` decoders with an async `from(str)` that may throw; any validator can be wrapped by hand — [cmd-ts README, custom types](https://github.com/Schniz/cmd-ts#decoding-custom-types-from-strings)
- commander accepts a custom parser function per option/argument (`.option(flags, description, parseFn, default)`), which is where a schema's `parse` can be called — [commander README, custom option processing](https://github.com/tj/commander.js#custom-option-processing)
- yargs offers `coerce` and `check` hooks — [yargs API docs](https://github.com/yargs/yargs/blob/main/docs/api.md)
- citty has no validator hook; requests are open since 2023 — [citty #84](https://github.com/unjs/citty/issues/84), [citty #103](https://github.com/unjs/citty/issues/103)
- oclif flags take a `parse` function ("instead of the user input, return a different value") — [oclif docs: Flags](https://oclif.io/docs/flags)
- `parseArgs` returns only strings and booleans; all coercion and validation is left to the caller — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)
- Outside the established set: Optique ships `@optique/standard-schema`, `@optique/zod` and `@optique/valibot` value parsers; trpc-cli lists `zod ^3.24 || ^4`, `valibot` and `effect` as peer dependencies and builds on commander — [Optique README](https://github.com/dahlia/optique#readme), [npm registry: trpc-cli](https://registry.npmjs.org/trpc-cli)

### Inferences
- "parseArgs + Zod 4" is the only zero-dependency route where one Zod object is the single source of truth for types and validation, at the cost of writing help, subcommands and error output by hand.
- With commander, putting Zod in the per-option parser keeps extra-typings inference (the parser's return type becomes the option type), so a documented template pattern is feasible without native support.

### Gaps
- I found no official commander, yargs, citty or oclif documentation page describing a Zod/Standard Schema pattern; the patterns above are inferred from their generic parser hooks.
- Not verified whether cleye's Standard Schema support works with Valibot and ArkType in practice (only Zod 4 was tested locally).

## Definition style: one declarative, copyable way, or builders / classes / decorators?

### Takeaway
citty, cleye, cmd-ts, meow, Stricli and `parseArgs` use a single object-literal definition; commander, yargs, cac and sade are chained builders whose behaviour depends on call order; Clipanion and oclif are class-based. None of them needs decorators or a build transform at current versions.

### Cited Findings
- commander: chained builder (`program.command().argument().option().action()`); options are declared as mini-DSL strings such as `'-p, --port <number>'` — [commander README](https://github.com/tj/commander.js#readme)
- yargs: chained builder plus command modules (`command`, `describe`, `builder`, `handler`) and `commandDir` — [yargs API docs](https://github.com/yargs/yargs/blob/main/docs/api.md)
- cac: chained builder with string grammar (`cli.command('build <entry> [...files]').option(...).action(...)`) — [cac README](https://github.com/cacjs/cac#readme)
- citty: one object literal passed to `defineCommand({ meta, args, subCommands, setup, cleanup, run })` — [citty README](https://github.com/unjs/citty#readme)
- cleye: one object literal passed to `cli({ name, parameters, flags, commands }, callback)`; positionals are strings like `'<file>'`, `'[rest...]'` — [cleye README](https://github.com/privatenumber/cleye#readme)
- meow: one call `meow(helpText, { importMeta, flags })`; the help text is hand-written, not generated from flags — [meow README](https://github.com/sindresorhus/meow#readme)
- sade: chained builder — [sade README](https://github.com/lukeed/sade#readme)
- Clipanion: "Commands are declared by extending from the `Command` abstract base class"; options are class property initializers (`name = Option.String()`), paths are a `static paths` array. No decorators in v3/v4 — [clipanion README](https://github.com/arcanis/clipanion#overview)
- cmd-ts: object literal passed to `command({ name, args, handler })`, with `subcommands({ cmds })` for nesting — [cmd-ts README](https://github.com/Schniz/cmd-ts#readme)
- oclif: class per command with `static flags`, `static args` and an async `run()`; commands are normally discovered from a directory, and the project "strongly encourage[s]" generating a CLI with the oclif generator — [@oclif/core README](https://github.com/oclif/core#readme)
- Stricli: `buildCommand({ func | loader, parameters, docs })` plus `buildRouteMap` and `buildApplication` — [Stricli docs: Commands](https://bloomberg.github.io/stricli/docs/features/command-routing/commands)
- `parseArgs`: one config object — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)

### Inferences
- Object-literal definitions (citty, cleye, cmd-ts, Stricli) give an agent exactly one shape to copy per command file; chained builders allow several equivalent spellings and (for extra-typings) a wrong-but-compiling one.
- Clipanion's class-field initializers rely on standard class-field semantics rather than decorators, so they are compatible with a no-transform rule, but the pattern is unusual and easy for an agent to get subtly wrong (for example forgetting `static override paths`).

### Gaps
- Not verified whether oclif's directory-based discovery works without its generator scaffolding under plain Node 26 type stripping (its docs still describe `ts-node`).

## API stability: versions, cadence, majors and breaking changes in the last three years

### Takeaway
commander, yargs, cac, cleye/type-flag, citty and oclif all shipped ESM-only or Node-floor breaking releases between mid-2025 and late 2026, so pre-2025 training data is partly stale for each. Clipanion's `latest` tag has been a release candidate since 2023, cmd-ts and citty are pre-1.0, and sade has not released since January 2022.

### Cited Findings
- commander: latest 15.1.0 (2026-11-07). Majors: 10 (2023-01), 11 (2023-06), 12 (2024-02), 13 (2024-12-30), 14 (2025-05-18), 15 (2026-05-29) — [npm registry: commander](https://registry.npmjs.org/commander)
- commander breaking changes: 13 made excess command-arguments an error by default and throws on unsupported flag strings such as `-ws`; 14 requires Node 20; 15 is ESM-only, requires Node 22.12+, removes `commander/esm.mjs`, and changes default handling of lone `--no-*` options. 15.1.0 deprecates `storeOptionsAsProperties()` and `combineFlagAndOptionalValue()`. Old majors get 12 months of security updates (14 until May 2027) — [commander CHANGELOG](https://github.com/tj/commander.js/blob/master/CHANGELOG.md)
- @commander-js/extra-typings: latest 15.1.0 (2026-11-08), peer dependency `commander ~15.1.0`; "The version numbering does not follow semantic versioning but instead aligns with the `commander` version number" — [npm registry](https://registry.npmjs.org/@commander-js/extra-typings), [extra-typings CHANGELOG](https://github.com/commander-js/extra-typings/blob/main/CHANGELOG.md)
- yargs: latest 18.2.1 (2026-12-08); `next` tag 19.0.0-alpha.0 (2026-11-28). Majors: 17 (2021-05), 18 (2025-05-27) — [npm registry: yargs](https://registry.npmjs.org/yargs)
- yargs 18 breaking changes: "yargs is now ESM first", singleton usage (`yargs.foo`, `yargs().argv`) removed, command names no longer derived from module filenames, Node `^20.19.0 || ^22.12.0 || >=23`. 19.0.0-alpha.0 drops Node 20 and makes the factory default to user arguments — [yargs releases](https://github.com/yargs/yargs/releases)
- cac: latest 7.1.1 (2026-11-20). 6.7.14 was published 2022-08-29 and 7.0.0 on 2026-02-27, a gap of about 3.5 years. 7.0.0 is ESM-only, requires Node 20.19+, renames `cli.on()` to `cli.addEventListener()`, and throws on unused args — [npm registry: cac](https://registry.npmjs.org/cac), [cac v7.0.0 release](https://github.com/cacjs/cac/releases/tag/v7.0.0)
- citty: latest 0.2.2 (2026-04-01); pre-1.0 since creation in April 2022; 13 versions in total. 0.1.6 (2024-02-14) to 0.2.0 (2026-01-20) was a gap of nearly two years. 0.2.0 breaking: ESM-only dist, parser switched to `node:util.parseArgs`, stricter parsed types, `enum` type added; 0.2.2 added a plugin system and subcommand aliases — [npm registry: citty](https://registry.npmjs.org/citty), [citty releases](https://github.com/unjs/citty/releases)
- cleye: latest 2.7.0 (2026-09-19); `beta` tag 3.0.0-beta.2 (2026-09-19). 1.0.0 (2022-01), 2.0.0 (2025-11-06, only breaking change: Node 20+). The 3.0 beta is a large rewrite: `command()` export removed in favour of a recursive `cli()`, CJS dropped, Node 22.22.2+, `cli()` always returns a Promise, new help renderer, `throwOnExit` + `CleyeExit` added — [npm registry: cleye](https://registry.npmjs.org/cleye), [cleye releases](https://github.com/privatenumber/cleye/releases)
- type-flag: latest 4.5.2 (2026-09-19); 3.0.0 (2022-11), 4.0.0 (2025-11-02); `beta` tag at 5.0.0-beta.28 (2026-11-14), which is ESM-only, Node 22.22.2+, renames the `'known-flag'` token to `'flag'` and makes `flags` null-prototype objects — [npm registry: type-flag](https://registry.npmjs.org/type-flag), [type-flag releases](https://github.com/privatenumber/type-flag/releases)
- meow: latest 14.1.0 (2026-02-20). Majors: 12 (2023-05), 13 (2023-12, Node 18), 14 (2025-09-15, Node 20). 14.1.0 added a `commands` option for subcommand parsing and `input.isRequired` — [npm registry: meow](https://registry.npmjs.org/meow), [meow releases](https://github.com/sindresorhus/meow/releases)
- sade: latest 1.8.1, published 2022-01-06; no release since. Last push to the repo 2024-09-27 — [npm registry: sade](https://registry.npmjs.org/sade), [sade repo](https://github.com/lukeed/sade)
- Clipanion: the `latest` dist-tag is `4.0.0-rc.4` (2024-09-06); rc.1 was published 2023-07-27; the last stable is 3.2.1 (2023-06-05). No commits since 2024-09-06 — [npm registry: clipanion](https://registry.npmjs.org/clipanion), [clipanion commits](https://github.com/arcanis/clipanion/commits/master)
- cmd-ts: latest 0.15.0 (2026-02-12); never reached 1.0 since March 2020; 0.13.0 (2023-07) to 0.14.1 (2025-08) was a two-year gap. 0.14.0 changed `--help` to exit 0; 0.15.0 added pluggable help formatters — [npm registry: cmd-ts](https://registry.npmjs.org/cmd-ts), [cmd-ts CHANGELOG](https://github.com/Schniz/cmd-ts/blob/main/CHANGELOG.md)
- @oclif/core: latest 5.1.17 (2026-12-07); 499 published versions; several patch releases per week. Majors: 3 (2023-10-04), 4 (2024-06-04), 5 (2026-08-31, breaking: Node >= 22) — [npm registry: @oclif/core](https://registry.npmjs.org/@oclif/core), [oclif/core CHANGELOG](https://github.com/oclif/core/blob/main/CHANGELOG.md)
- `parseArgs`: added in Node 18.3/16.17, "no longer experimental" since v20.0.0; last documented change is `allowNegative` in v22.4.0/v20.16.0 — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)
- Stricli: latest 1.3.0 (2026-07-16); 1.0.0 on 2024-10-01; 17 versions, no second major — [npm registry: @stricli/core](https://registry.npmjs.org/@stricli/core)

### Inferences
- Lowest churn in the public API: `parseArgs` (stable since Node 20), Stricli (one major), commander (yearly majors, but each with a small, documented break and a published release policy).
- Highest staleness risk for an LLM: cac (v7 renamed the event API), citty (0.2 changed parser and types), cleye (v3 beta removes `command()`), yargs (v18 removed the singleton that most older examples use).
- Pinning Clipanion means pinning a two-year-old release candidate; pinning cleye means choosing between 2.x and an imminent incompatible 3.0.

### Gaps
- oclif 4.0.0's changelog entry lists no breaking-change text in the section I read; the v4 migration details were not retrieved.
- No release date is announced for cleye 3.0, type-flag 5.0, yargs 19 or Clipanion 4.0 stable.

## Agent-facing docs and machine-readable surface

### Takeaway
Among the established libraries, only Stricli publishes `llms.txt`/`llms-full.txt`; cac, cleye and type-flag ship an agent skill (`skills/<name>/SKILL.md`) in the repo and npm package; citty has an `AGENTS.md` describing its public API. None of the established libraries emits help as JSON; only oclif (manifest) and Stricli (`generateHelpTextForAllCommands`) expose a programmatic dump of the command tree.

### Cited Findings
- Stricli: "The documentation site publishes an `llms.txt` index and a full-content `llms-full.txt` file"; both return HTTP 200 (about 19 KB and 245 KB) — [Stricli README, AI Assistants](https://github.com/bloomberg/stricli#ai-assistants), [llms.txt](https://bloomberg.github.io/stricli/llms.txt), [llms-full.txt](https://bloomberg.github.io/stricli/llms-full.txt)
- Stricli exports `generateHelpTextForAllCommands()` returning documented commands, and `proposeCompletions()`; shell autocomplete is a first-party package `@stricli/auto-complete` — [Stricli llms.txt index](https://bloomberg.github.io/stricli/llms.txt)
- cac: the repo has `skills/cac/SKILL.md` plus reference files, generated from the repository at a commit dated 2026-04-07 — [cac skills/cac/SKILL.md](https://github.com/cacjs/cac/blob/main/skills/cac/SKILL.md), [cac skills/GENERATION.md](https://github.com/cacjs/cac/blob/main/skills/GENERATION.md)
- cleye: the repo has `skills/cleye/SKILL.md` ("Use when building Node.js CLI scripts with cleye"); the 3.0 beta notes "make bundled cleye skill installable". Note: the skill on the default branch still documents the `command()` export that the 3.0 beta removes — [cleye skills/cleye/SKILL.md](https://github.com/privatenumber/cleye/blob/master/skills/cleye/SKILL.md), [cleye releases](https://github.com/privatenumber/cleye/releases)
- type-flag: a `skills` directory exists in the repo root — [type-flag repo](https://github.com/privatenumber/type-flag)
- citty: `AGENTS.md` and `CLAUDE.md` in the repo root; `AGENTS.md` lists project structure and the public API (written mainly for contributors) — [citty AGENTS.md](https://github.com/unjs/citty/blob/main/AGENTS.md)
- No `llms.txt` at the docs sites of oclif, yargs, Clipanion or cmd-ts (HTTP 404 on 2026-12-10) — [oclif.io/llms.txt](https://oclif.io/llms.txt), [yargs.js.org/llms.txt](https://yargs.js.org/llms.txt), [mael.dev/clipanion/llms.txt](https://mael.dev/clipanion/llms.txt), [cmd-ts.vercel.app/llms.txt](https://cmd-ts.vercel.app/llms.txt)
- commander, extra-typings, meow, sade, Clipanion, cmd-ts and oclif/core have no `AGENTS.md`, `CLAUDE.md`, `llms.txt` or `skills` entry in the repo root (root tree listing, 2026-12-10) — [commander](https://github.com/tj/commander.js), [meow](https://github.com/sindresorhus/meow), [sade](https://github.com/lukeed/sade), [clipanion](https://github.com/arcanis/clipanion), [cmd-ts](https://github.com/Schniz/cmd-ts), [oclif/core](https://github.com/oclif/core)
- Node.js publishes `https://nodejs.org/llms.txt` and serves API docs as Markdown (for example `util.md`) — [nodejs.org/llms.txt](https://nodejs.org/llms.txt), [util.md](https://nodejs.org/docs/latest/api/util.md)
- yargs generates completion scripts via `.completion()` (bash/zsh; fish added in 18.2.0) — [yargs API docs](https://github.com/yargs/yargs/blob/main/docs/api.md), [yargs v18.2.0 release](https://github.com/yargs/yargs/releases/tag/v18.2.0)
- oclif: autocomplete (commands, flags and flag values) and README auto-documentation are listed features; an `oclif.manifest.json` cache of command metadata is referenced in the flags docs — [@oclif/core README](https://github.com/oclif/core#readme), [oclif docs: Flags](https://oclif.io/docs/flags)
- Clipanion exposes `Cli#definitions()` and `Cli#usage()` in its API reference — [clipanion docs: Cli API](https://mael.dev/clipanion/docs/api/cli)
- citty exposes `renderUsage(cmd)` returning the help text as a string — [citty README, API](https://github.com/unjs/citty#api)
- For contrast, outside the established set: Optique and Gunshi both publish `llms.txt` and `llms-full.txt`, and Optique's repo has `AGENTS.md`, `.agents` and `.claude-plugin` — [optique.dev/llms.txt](https://optique.dev/llms.txt), [gunshi.dev/llms.txt](https://gunshi.dev/llms.txt), [Optique repo](https://github.com/dahlia/optique)

### Inferences
- For commander and yargs the agent-readiness argument is training-data volume, not agent-facing docs: neither publishes anything for agents, and both changed defaults since most of that training data was written.
- A template could vendor a short skill or `AGENTS.md` section for whichever library is chosen; cac and cleye show the pattern of shipping `SKILL.md` inside the package.

### Gaps
- I did not find an official MCP server for any established library. A third-party Algolia DocSearch MCP endpoint for Stricli docs appeared in search results but I did not verify it — [docsearch.algolia.com entry](https://docsearch.algolia.com/mcp/docs/repo/bloomberg/stricli)
- JSON help output: found none documented for commander, yargs, cac, citty, cleye, meow, sade, cmd-ts or Clipanion; absence is from README/doc greps, not exhaustive.
- oclif's manifest format, `--json` flag support (`enableJsonFlag`) and `oclif readme` generator were not confirmed from a fetched page.
- Shell completion for commander, cac, citty, cleye, meow, sade, cmd-ts: none found in their READMEs; not exhaustively checked for third-party add-ons.

## Testability: in-process runs, injected argv/stdout/stderr, and `process.exit`

### Takeaway
Stricli and Clipanion are designed around an injected context (streams and exit handling), cmd-ts offers `runSafely`/`dryRun` that return a `Result` without side effects, and commander and yargs can be made testable with explicit opt-outs (`exitOverride()` + `configureOutput()`, `exitProcess(false)` + `fail()`). citty's `runMain` and cleye 2.x call `process.exit` directly.

### Cited Findings
- commander: `program.exitOverride()` makes commander throw a `CommanderError` instead of calling `process.exit`; `configureOutput({ writeOut, writeErr, outputError })` redirects output; `parse(args, { from: 'user' })` accepts injected argv; since 13.0.0 `.parse()` may be called multiple times on the same program — [commander README, Override exit and output handling](https://github.com/tj/commander.js#override-exit-and-output-handling), [commander CHANGELOG 13.0.0](https://github.com/tj/commander.js/blob/master/CHANGELOG.md)
- yargs: exits by default; `.exitProcess(false)` disables that, `.fail()` customises failure handling, and `.parse(args, context, parseCallback)` / `.parseAsync()` accept injected args and capture output in the callback — [yargs API docs](https://github.com/yargs/yargs/blob/main/docs/api.md)
- cac: `cli.parse(argv, { run: false })` then `await cli.runMatchedCommand()` inside your own try/catch; the 7.1.1 bundle contains no `process.exit` call (grep of `dist/index.js`) — [cac README, error handling](https://github.com/cacjs/cac#error-handling), [cac@7.1.1 dist/index.js](https://cdn.jsdelivr.net/npm/cac@7.1.1/dist/index.js)
- citty: `runMain` calls `process.exit(0)` after `--help` and `process.exit(1)` on any error and prints via `console`; `runCommand(cmd, { rawArgs })` is the in-process entry that returns a result and does not exit; no stream injection — [citty src/main.ts](https://github.com/unjs/citty/blob/main/src/main.ts), [citty README, API](https://github.com/unjs/citty#api)
- cleye: argv can be passed as the third argument to `cli()`; `process.exit` is called in `src/cli.ts` on the default branch; `throwOnExit` + `CleyeExit` "for non-intrusive embedding" exists only in the 3.0 beta — [cleye src/cli.ts](https://github.com/privatenumber/cleye/blob/master/src/cli.ts), [cleye v3.0.0-beta.1 release](https://github.com/privatenumber/cleye/releases/tag/v3.0.0-beta.1)
- meow: `showHelp([exitCode=2])` and `showVersion()` exit the process; `argv` can be injected as an option; with `commands`, an unknown command shows help and exits — [meow README](https://github.com/sindresorhus/meow#readme)
- sade: `prog.parse(argv, { lazy: true })` returns `{ name, args, handler }` without running the handler — [sade README, opts.lazy](https://github.com/lukeed/sade#optslazy)
- Clipanion: commands write to `this.context.stdout`/`stderr`; the default context is `{ env, stdin, stdout, stderr, colorDepth }` and can be replaced; `Cli#run(input, context)` resolves with the exit code; `Cli#runExit` "sets `process.exitCode` accordingly. Note that it won't directly call `process.exit`" — [clipanion docs: Execution Contexts](https://mael.dev/clipanion/docs/contexts), [clipanion docs: Cli API](https://mael.dev/clipanion/docs/api/cli)
- cmd-ts: `runSafely(cmd, argv)` "Runs a command but does not apply any effect" and returns `Result<Exit, T>`; `dryRun` returns a `Result<string, T>`; `run` applies the exit effect — [cmd-ts src/runner.ts](https://github.com/Schniz/cmd-ts/blob/main/src/runner.ts)
- oclif: commands can be tested by calling `MyCommand.run()`; `@oclif/test`'s `runCommand()` returns captured `stdout`, `stderr` and an `error` whose `error.oclif.exit` carries the exit code; mocha is the "preferred" framework and Vitest needs `disableConsoleIntercept: true` — [oclif docs: Testing](https://oclif.io/docs/testing)
- Stricli: `run(app, inputs, context)`; the context supplies `process` (stdout/stderr and exit code) and is bound to `this` in the command function, "this indirection allows for injecting alternate implementations without hot-swapping globals"; the docs show a `buildContextForTest()` pattern; `determineExitCode` customises the exit code for thrown errors — [Stricli docs: Isolated Context](https://bloomberg.github.io/stricli/docs/features/isolated-context), [Stricli docs: Testing](https://bloomberg.github.io/stricli/docs/testing)
- `parseArgs`: pure function taking `args`; throws on invalid input in strict mode; no I/O or exit — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)

### Inferences
- For Vitest in-process tests with no global patching, the cleanest designs are Stricli, Clipanion, cmd-ts (`runSafely`) and hand-rolled `parseArgs`; commander is workable with a small factory that applies `exitOverride()` and `configureOutput()` to every command (subcommands must inherit these settings).
- citty tests must target `runCommand` and avoid `runMain`, and still need `console` spies to capture output.

### Gaps
- Not verified whether commander's `exitOverride`/`configureOutput` are inherited by subcommands created before the call (I believe this depends on call order; no source fetched).
- meow's exact exit behaviour on validation errors was not read from source.

## Runtime: ESM, minimum Node, dependencies, install size, lazy subcommands

### Takeaway
commander, cac, citty, meow, type-flag and Stricli have zero runtime dependencies and are ESM (commander, cac, citty and meow ESM-only); yargs pulls 6 direct dependencies, cmd-ts 4, and @oclif/core 18. citty, Stricli and oclif document lazy loading of subcommands.

### Cited Findings
(Dependency lists, `engines`, `type` and unpacked sizes are from the npm registry JSON for the `latest` version; "on disk" is `du -sh` of the installed package directory in my local install, excluding dependencies.)

| Package | Version | Module format | `engines.node` | Runtime deps | Unpacked / on disk | Source |
|---|---|---|---|---|---|---|
| commander | 15.1.0 | ESM-only (`type: module`) | `>=22.12.0` | 0 | 207 KB / 232 KB | [registry](https://registry.npmjs.org/commander) |
| @commander-js/extra-typings | 15.1.0 | ESM, types only | none declared | 0 (peer: `commander ~15.1.0`) | 54 KB / 64 KB | [registry](https://registry.npmjs.org/@commander-js/extra-typings) |
| yargs | 18.2.1 | ESM-first | `^20.19.0 \|\| ^22.12.0 \|\| >=23` | 6: cliui, escalade, get-caller-file, string-width, y18n, yargs-parser (+ `@types/yargs` for types) | 237 KB / 372 KB | [registry](https://registry.npmjs.org/yargs) |
| cac | 7.1.1 | ESM-only | `>=20.19.0` | 0 | 42 KB / 52 KB | [registry](https://registry.npmjs.org/cac) |
| citty | 0.2.2 | ESM-only | none declared | 0 | 35 KB / 52 KB | [registry](https://registry.npmjs.org/citty) |
| cleye | 2.7.0 | ESM + CJS | none declared | 3: ansis, terminal-columns, type-flag | 80 KB / 92 KB | [registry](https://registry.npmjs.org/cleye) |
| type-flag | 4.5.2 | ESM + CJS | none declared | 0 | 46 KB / 64 KB | [registry](https://registry.npmjs.org/type-flag) |
| meow | 14.1.0 | ESM-only | `>=20` | 0 (dependencies are bundled) | 411 KB / 428 KB | [registry](https://registry.npmjs.org/meow) |
| sade | 1.8.1 | CJS + `.mjs` build, no `exports` map | `>=6` | 1: mri | 32 KB / 48 KB | [registry](https://registry.npmjs.org/sade) |
| clipanion | 4.0.0-rc.4 | CJS main with `exports` map | none declared | 1: typanion (also a peer) | 235 KB / 428 KB | [registry](https://registry.npmjs.org/clipanion) |
| cmd-ts | 0.15.0 | CJS main (`dist/cjs/index.js`), no `exports` map | none declared | 4: chalk, debug, didyoumean, strip-ansi | 407 KB / 820 KB | [registry](https://registry.npmjs.org/cmd-ts) |
| @oclif/core | 5.1.17 | CJS package with `exports` map | `>=22.0.0` | 18 direct | 459 KB / 868 KB | [registry](https://registry.npmjs.org/@oclif/core) |
| @stricli/core | 1.3.0 | ESM (`type: module`) | none declared | 0 | 327 KB / 260 KB | [registry](https://registry.npmjs.org/@stricli/core) |
| `node:util` parseArgs | built in | n/a | Node 18.3+ (stable since 20) | 0 | 0 | [Node docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig) |

- All of the above imported and type-checked from an ESM project (`"type": "module"`, `module: nodenext`) in my local test, including the CJS-published cmd-ts, clipanion, sade and @oclif/core (no URL; local type-check).
- commander 15 "is ESM only" and needs Node 22.12+ for `require(esm)` — [commander CHANGELOG 15.0.0](https://github.com/tj/commander.js/blob/master/CHANGELOG.md)
- citty 0.2.0: "now zero dependency reducing install size from 267kB to 22.8kB" — [citty v0.2.0 release](https://github.com/unjs/citty/releases/tag/v0.2.0)
- Lazy subcommands — citty: `subCommands: { sub: () => import("./sub.mjs").then((m) => m.default) }`, and `meta`, `args`, `subCommands` all accept lazy `Resolvable` values — [citty README, Lazy Commands](https://github.com/unjs/citty#lazy-commands)
- Lazy subcommands — Stricli: `loader: async () => import("./impl")` so "the command can be defined and referenced when parsing/generating help" without loading the implementation — [Stricli docs: Commands, lazy loader](https://bloomberg.github.io/stricli/docs/features/command-routing/commands#lazy-loader)
- Lazy subcommands — oclif: "only the command to be executed will be required with node"; the README also claims "only 28 dependencies in a minimal setup—including all transitive dependencies" — [@oclif/core README](https://github.com/oclif/core#readme)
- commander's alternative to in-process handlers is "stand-alone executable (sub)commands", separate files spawned as child processes — [commander README](https://github.com/tj/commander.js#stand-alone-executable-subcommands)
- Stricli's docs note that with Clipanion "all commands must be loaded at runtime" because every command defines its own paths (a competitor's characterisation) — [Stricli docs: Alternatives Considered](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)
- yargs 18: "commandDir now works with ESM files" — [yargs v18.0.0 release](https://github.com/yargs/yargs/releases/tag/v18.0.0)
- The oclif README still says "Currently, Node 18+ is supported" while the package's `engines` is `>=22.0.0` (stale README) — [@oclif/core README](https://github.com/oclif/core#readme), [registry](https://registry.npmjs.org/@oclif/core)
- oclif's ESM guide describes dev execution through `ts-node/esm` or `tsx` — [oclif docs: ESM](https://oclif.io/docs/esm)

### Inferences
- For an ESM-only, exact-pinned, few-dependency template on Node 26, the zero-dependency ESM set is commander (+ types package), cac, citty, meow, type-flag and Stricli; cleye adds two small transitive packages; `parseArgs` adds nothing.
- commander has no documented lazy `import()` per subcommand, so large CLIs load all command modules unless the author defers imports inside action handlers.

### Gaps
- Transitive dependency totals per library were not computed individually (my install combined all libraries: 79 store entries in total).
- packagephobia/bundlephobia install sizes were not fetched; the figures are npm `unpackedSize` and local `du`.
- Lazy loading in yargs, cac, cleye, meow, cmd-ts and Clipanion: no documented mechanism found, not exhaustively checked.

## Features: subcommands, generated help, `--version`, usage errors, "did you mean"

### Takeaway
All frameworks except `parseArgs` generate help and handle subcommands (meow only since 14.1.0, and its help text is hand-written). "Did you mean" suggestions are documented for commander, yargs, cleye (strict flags), cmd-ts (via its `didyoumean` dependency) and Stricli.

### Cited Findings
- commander: subcommands, auto help, `.version()`, usage errors; "The default behaviour is to suggest correct spelling after an error for an unknown command or option" (`showSuggestionAfterError`); help groups since 14.0.0; excess arguments are an error since 13.0.0 — [commander README](https://github.com/tj/commander.js#readme), [commander CHANGELOG](https://github.com/tj/commander.js/blob/master/CHANGELOG.md)
- yargs: commands, generated help, `.version()`, `.strict()`, `.recommendCommands()`, `.completion()`, localisation (y18n) — [yargs API docs](https://github.com/yargs/yargs/blob/main/docs/api.md)
- cac: commands, default command, `cli.help()`, `cli.version()`, variadic and dot-nested options; v7 throws on unused args — [cac README](https://github.com/cacjs/cac#readme), [cac v7.0.0 release](https://github.com/cacjs/cac/releases/tag/v7.0.0)
- citty: nested subcommands, aliases, default subcommand, auto usage, built-in `--help`/`-h` and `--version`/`-v`, `--no-` negation, setup/cleanup hooks and plugins — [citty README](https://github.com/unjs/citty#readme), [citty v0.2.2 release](https://github.com/unjs/citty/releases/tag/v0.2.2)
- cleye: commands, generated `--help`, version flag, `strictFlags` with "Error: Unknown flag: --baz. (Did you mean --bar?)" (within 2 edits); unknown flags are otherwise collected in `unknownFlags` rather than rejected — [cleye README, Strict flags](https://github.com/privatenumber/cleye#strict-flags)
- meow: `autoHelp`, `autoVersion`, `allowUnknownFlags`, `choices`, `isRequired`, `isMultiple`; subcommand dispatch via `commands` (added 14.1.0) returns remaining input "so they can be passed to a subcommand parser" — [meow README](https://github.com/sindresorhus/meow#readme)
- sade: subcommands, aliases, default command, generated help, `.version()`, `unknown` callback for unknown flags — [sade README](https://github.com/lukeed/sade#readme)
- Clipanion: nested command paths, generated help pages from `static usage`, built-in help and version commands, option proxying, batches and negations — [clipanion README](https://github.com/arcanis/clipanion#why)
- cmd-ts: nested subcommands, "awesome error reporting", `version` on commands, `--help`/`--version` handled before parsing (0.14.3), `examples` and pluggable help formatters (0.15.0); depends on `didyoumean` — [cmd-ts README](https://github.com/Schniz/cmd-ts#readme), [cmd-ts CHANGELOG](https://github.com/Schniz/cmd-ts/blob/main/CHANGELOG.md), [registry](https://registry.npmjs.org/cmd-ts)
- oclif: topics/subcommands, help, plugins, hooks, autocomplete, README generation, installers with auto-update — [@oclif/core README](https://github.com/oclif/core#readme)
- Stricli: route maps (nested commands), `--help`/`--helpAll`, `--version` integration, typed scanner errors (`FlagNotFoundError`, `UnsatisfiedPositionalError`, ...), "did you mean" using Damerau-Levenshtein distance, localisation, shell autocomplete — [Stricli llms.txt](https://bloomberg.github.io/stricli/llms.txt), [Stricli docs: Configuration](https://bloomberg.github.io/stricli/docs/features/configuration)
- `parseArgs`: no subcommands, help, version or suggestions; throws on unknown options in strict mode; `tokens: true` exposes parse detail for building these by hand — [Node.js util.parseArgs docs](https://nodejs.org/docs/latest/api/util.html#utilparseargsconfig)

### Inferences
- With `parseArgs` the template itself must own help rendering, subcommand dispatch and usage errors: more code for an agent to maintain, but no third-party API to hallucinate.

### Gaps
- "Did you mean" for cac, citty, sade, meow, Clipanion and oclif: not found in READMEs; oclif has a separate `plugin-not-found` package that I did not verify.

## Maintenance: maintainers, stars, issues, downloads, bus factor

### Takeaway
commander and yargs dominate downloads and share one very active maintainer (shadowspawn); cac was revived in 2026 by sxzz after 3.5 years without a release; sade and Clipanion are effectively dormant; cleye/type-flag, meow, cmd-ts and citty each depend on one or two individuals; oclif and Stricli are company-backed.

### Cited Findings
(Stars, open issues excluding PRs, and last push from the GitHub API on 2026-12-10; weekly downloads from the npm downloads API for 2026-12-03 to 2026-12-09; maintainers from the npm registry.)

| Library | Stars | Open issues | Last push | Weekly npm downloads | npm maintainers | Links |
|---|---|---|---|---|---|---|
| commander | 28,474 | 5 | 2026-12-10 | 825,836,389 | shadowspawn, abetomo | [repo](https://github.com/tj/commander.js), [npm](https://www.npmjs.com/package/commander), [downloads](https://api.npmjs.org/downloads/point/last-week/commander) |
| @commander-js/extra-typings | 126 | 0 | 2026-12-09 | 9,007,579 | abetomo, shadowspawn | [repo](https://github.com/commander-js/extra-typings), [npm](https://www.npmjs.com/package/@commander-js/extra-typings) |
| yargs | 11,513 | 186 | 2026-12-09 | 417,641,136 | bcoe, shadowspawn | [repo](https://github.com/yargs/yargs), [docs](https://yargs.js.org/), [npm](https://www.npmjs.com/package/yargs) |
| cac | 3,159 | 20 | 2026-12-06 | 74,658,352 | egoist, sxzz | [repo](https://github.com/cacjs/cac), [npm](https://www.npmjs.com/package/cac) |
| citty | 1,511 | 45 | 2026-12-07 | 50,251,642 | pi0, danielroe | [repo](https://github.com/unjs/citty), [npm](https://www.npmjs.com/package/citty) |
| cleye | 695 | 13 | 2026-09-19 | 823,188 | hirokiosame (privatenumber) | [repo](https://github.com/privatenumber/cleye), [npm](https://www.npmjs.com/package/cleye) |
| type-flag | 227 | 1 | 2026-11-14 | 921,391 | hirokiosame | [repo](https://github.com/privatenumber/type-flag), [npm](https://www.npmjs.com/package/type-flag) |
| meow | 3,723 | 3 | 2026-07-21 | 49,147,325 | sindresorhus | [repo](https://github.com/sindresorhus/meow), [npm](https://www.npmjs.com/package/meow) |
| sade | 1,076 | 12 | 2024-09-27 | 16,651,209 | lukeed | [repo](https://github.com/lukeed/sade), [npm](https://www.npmjs.com/package/sade) |
| Clipanion | 1,256 | 35 | 2024-09-06 | 7,512,065 | arcanis | [repo](https://github.com/arcanis/clipanion), [docs](https://mael.dev/clipanion/), [npm](https://www.npmjs.com/package/clipanion) |
| cmd-ts | 365 | 37 | 2026-11-13 | 315,699 | schlez (Schniz) | [repo](https://github.com/Schniz/cmd-ts), [docs](https://cmd-ts.vercel.app/), [npm](https://www.npmjs.com/package/cmd-ts) |
| @oclif/core | 321 | 11 | 2026-12-09 | 18,468,421 | jimjag, salesforce-releases | [repo](https://github.com/oclif/core), [docs](https://oclif.io/), [npm](https://www.npmjs.com/package/@oclif/core) |
| @stricli/core | 1,123 | 19 | 2026-12-01 | 1,929,882 | bloomberg-oss, bbgbuilder, molisani | [repo](https://github.com/bloomberg/stricli), [docs](https://bloomberg.github.io/stricli/), [npm](https://www.npmjs.com/package/@stricli/core) |

- commander 15.1.0 added a policy to "limit Pull Requests to reduce volume and improve quality" — [commander CHANGELOG 15.1.0](https://github.com/tj/commander.js/blob/master/CHANGELOG.md)
- cac's 7.x releases are authored by sxzz and "sxzzbot"; three of the four 7.0.1 to 7.1.1 fixes are prototype-pollution or argv-handling fixes — [cac releases](https://github.com/cacjs/cac/releases)
- Clipanion "is used in Yarn" — [clipanion README](https://github.com/arcanis/clipanion#readme)
- oclif "was built out of the Salesforce CLI" — [@oclif/core README](https://github.com/oclif/core#readme)
- Stricli "was developed by Bloomberg" — [Stricli README](https://github.com/bloomberg/stricli#rationale)
- Other strongly typed libraries noticed but not researched in depth (all newer than the established set):
  - Optique `@optique/core` 1.4.0 (2026-11-19; 1.0.0 on 2026-04-14), 0 deps, Node >= 20 / Deno / Bun, 750 stars, 1,478,311 weekly downloads, single maintainer; parser-combinator library, not a command framework — [registry](https://registry.npmjs.org/@optique/core), [repo](https://github.com/dahlia/optique)
  - Gunshi 0.37.3 on `latest` (2026-09-16) with `1.0.0-rc.13` (2026-11-23; first 1.0 beta 2026-10-01), 0 deps, Node >= 22, 479 stars, 555,215 weekly downloads, single maintainer — [registry](https://registry.npmjs.org/gunshi), [repo](https://github.com/kazupon/gunshi)
  - incur 0.12.1 (2026-12-09; created 2026-02-26), 7 deps including zod and `@modelcontextprotocol/server`, Node >= 22, 654 stars, 760,118 weekly downloads — [registry](https://registry.npmjs.org/incur), [repo](https://github.com/wevm/incur)
  - trpc-cli 0.17.1 (2026-10-01), depends on commander, 328,146 weekly downloads — [registry](https://registry.npmjs.org/trpc-cli), [repo](https://github.com/mmkal/trpc-cli)
  - @effect/cli 0.77.2 (2026-09-15), requires the Effect ecosystem as peers, 215,006 weekly downloads — [registry](https://registry.npmjs.org/@effect/cli)
  - @drizzle-team/brocli 0.12.1 (2026-09-04), 0 deps, 40,474,658 weekly downloads (driven by drizzle-kit) — [registry](https://registry.npmjs.org/@drizzle-team/brocli), [repo](https://github.com/drizzle-team/brocli)
  - Crust `@crustjs/core` 0.8.0 (2026-12-10), Node >= 24 and Bun >= 1.4, 11,187 weekly downloads — [registry](https://registry.npmjs.org/@crustjs/core), [repo](https://github.com/chenxin-yan/crust)

### Inferences
- Download counts for commander, yargs, cac, citty, meow and sade are dominated by transitive use inside other tools; they indicate that the package will keep being patched, not that its current API is well represented in LLM training data.
- Bus factor is one person for cleye/type-flag, meow, sade, Clipanion and cmd-ts. shadowspawn is a shared dependency for commander, extra-typings and yargs.
- Clipanion's maintenance risk is partly offset by Yarn depending on it, but the two-year gap with an unreleased RC suggests maintenance only as far as Yarn needs.

### Gaps
- Contributor-activity distribution (commits per maintainer in 2026) was not measured.
- GitHub "open issues" for commander (5) and meow (3) reflect aggressive triage; I did not review what was closed as won't-fix.

## Main trade-offs, stated plainly, and who should not pick each

### Takeaway
No established library scores well on both axes at once: the best-typed object-literal APIs (cleye, cmd-ts, Stricli, Clipanion) are either churning, pre-1.0, dormant or little-known to LLMs, while the best-known ones (commander, yargs) need care or extra packages for type safety. The "no framework" baseline (`parseArgs` + Zod 4) is the most stable and fully typed but leaves help and subcommands to the template.

### Cited Findings
- 2026 comparison posts mostly recommend commander as the general default and Stricli or Clipanion when compile-time type safety is the priority; one DEV article says commander's type-safety gap versus yargs is negligible, another says option types must be extracted manually. These are blogs and vendor docs and I did not verify their claims — [DEV: Building CLI apps with TypeScript in 2026 (Optique's author)](https://dev.to/hongminhee/building-cli-apps-with-typescript-in-2026-5c9d), [DEV: Commander.js vs Yargs in 2026](https://dev.to/chengyixu/commanderjs-vs-yargs-which-cli-framework-should-you-use-in-2026-3ejm), [PkgPulse: best CLI frameworks 2026](https://www.pkgpulse.com/guides/best-cli-frameworks-nodejs-2026), [Stricli docs: Alternatives Considered](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)
- Stricli's own comparison argues that method-chaining libraries (commander, yargs, cac) make accurate argument types harder, that oclif's static properties must be defined with the library's helpers, and that Clipanion must load all commands at runtime (a competitor's view) — [Stricli docs: Alternatives Considered](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)

### Inferences
(Each line synthesises the cited findings in the sections above.)

- commander + extra-typings. For: zero deps, ESM-only, exact inference in my TS 7 strict test, `exitOverride`/`configureOutput` for tests, suggestions built in, a published release policy, by far the largest body of examples. Against: two packages whose versions must match; inference silently degrades if not chained; string mini-DSL for flags; a major per year with behaviour changes in 13 and 15 that older examples predate; no agent-facing docs; no native schema support. Not for: people who want one object literal per command or native Zod schemas.
- yargs. For: feature-rich (completion, i18n, strict mode, command recommendations), huge usage. Against: 6 runtime deps plus a DefinitelyTyped package one major behind the runtime; `parse()` returns a sync-or-Promise union; index signature hides typos; v18 removed the singleton API used in most older examples; 186 open issues. Not for: a minimal-dependency strict-TypeScript template.
- cac. For: tiny, zero deps, ESM-only, revived in 2026, ships an agent skill. Against: handler arguments are `any`; v7 renamed the event API. Not for: anyone who needs type safety.
- citty. For: one object literal, zero deps, lazy subcommands, used across UnJS/Nuxt tooling, `AGENTS.md`. Against: pre-1.0 with a breaking 0.2; no number type, no variadic flags/positionals, no validator hook; unknown keys type-check; `runMain` hard-exits. Not for: CLIs that need numeric or repeated arguments or strict typo checking.
- cleye (+ type-flag). For: the best inference among the object-literal APIs in my test, typed positionals from string literals, native Standard Schema flags (Zod 4 verified), "did you mean", bundled skill. Against: one maintainer; 2.x calls `process.exit`; a large incompatible 3.0 is in beta (removes `command()`, ESM-only, Node 22.22.2+), so both today's API and the bundled skill are about to go stale; under 1M weekly downloads means thin training data. Not for: those who need API stability over the next year.
- meow. For: zero deps, trusted maintainer, simple. Against: hand-written help text, untyped positionals, `choices` not narrowed, subcommands only since February 2026 and minimal. Not for: multi-command CLIs.
- sade. For: tiny. Against: no release since January 2022, `any` handlers, CJS-era packaging. Not for: new strict-TypeScript projects.
- Clipanion. For: exact inference, injectable context and exit codes, proven in Yarn, one dependency (typanion). Against: class-based; `latest` is an RC from September 2024 with no commits since; validation tied to Typanion rather than Standard Schema; no agent docs. Not for: those who want function/object definitions or an actively released dependency.
- cmd-ts. For: exact inference, composable decoders, `runSafely` for tests, good error output. Against: pre-1.0 for six years, single maintainer, 4 legacy runtime deps (chalk, debug, didyoumean, strip-ansi), CJS main without an `exports` map, about 316K weekly downloads. Not for: zero-dependency or ESM-purist templates.
- @oclif/core. For: full framework (plugins, hooks, autocomplete, installers, manifest), company-backed, very frequent releases. Against: 18 direct dependencies, class-based with directory discovery and generator scaffolding, CJS package, docs oriented to ts-node and mocha, `options` not narrowed on `Flags.string`. Not for: a small personal starter; it is the heaviest option here.
- Stricli. For: zero deps, ESM, one major since 2024, types driven from the function signature, injected context, lazy loaders, completions, `llms.txt`/`llms-full.txt`. Against: own `.d.ts` errors under `exactOptionalPropertyTypes` with `skipLibCheck: false`; no schema integration; flag specs are verbose (`kind`, `parse`, `brief` on everything); smaller training footprint than commander. Not for: templates that insist on `skipLibCheck: false`, or on Zod as the single source of truth.
- `node:util` `parseArgs` + Zod 4. For: zero dependencies, stable since Node 20, Markdown docs and `llms.txt` from Node, exact types end to end through Zod, trivially testable. Against: only string/boolean options; no subcommands, help, version, completion or suggestions, all of which the template must implement and maintain. Not for: CLIs with many subcommands unless the template supplies a small dispatcher.

### Gaps
- I found no measured evidence (benchmarks or evals) of how accurately current LLM coding agents write code for each library; axis (B) is argued from proxies: API shape, churn, docs for agents, and download volume.
- No maintainer blog post from 2025-2026 comparing these libraries on TypeScript 7 strictness was found.
- The local type-check covered one representative command per library; edge cases may behave differently.
