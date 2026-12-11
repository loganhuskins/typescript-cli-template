# Agent-oriented TypeScript CLI frameworks and toolkits (state as of 2026-12-10)

Method note for the report writer. All versions, dates, dependency lists, engines and weekly downloads below were read on 2026-12-10 from the npm registry API (`https://registry.npmjs.org/<pkg>`) and the npm downloads API (`https://api.npmjs.org/downloads/point/last-week/<pkg>`, window 2026-12-03 to 2026-12-09). Stars, creation dates and last-push dates were read from the GitHub REST API the same day. Feature statements are quoted from each project's README or docs (fetched raw the same day). "Verified" below means "I read it in the project's own README/docs/registry metadata"; I did not install or execute any of these frameworks, so no behaviour was verified by running code, and nothing was checked against TypeScript 7 or Node 26 specifically.

## Which TypeScript CLI frameworks advertise agent-oriented design, and exactly what do they provide?

### Takeaway
Four maintained frameworks put agents in their headline and ship real agent surfaces: **incur** (wevm), **Crust** (chenxin-yan), **gunshi** (kazupon) and **goke** (remorses); **Clerc** (v2 beta) and **Bunli** (Bun-only) add MCP/skills via plugins. The strongly typed incumbents **Stricli** and **Optique** do not ship agent runtime features (no MCP, no skill generation) but do publish llms.txt / llms-full.txt, and **trpc-cli** has only agent detection plus JSON input.

### Cited Findings

**incur (wevm) - "CLI framework for agents and humans"**
- GitHub description is "CLI framework for agents and humans" — [repo](https://github.com/wevm/incur)
- README feature list (quoted): "Agent discovery: built-in Skills and MCP sync (`skills add`, `mcp add`) so agents find your CLI automatically"; "Multi-language: Rust, Python, and Zig ports with the same output, help, and agent integrations"; "Session savings: up to 3x fewer tokens per session vs. MCP or skill alternatives"; "Call-to-actions: suggest next commands to agents and humans after a run"; "TOON output: token-efficient default format that agents parse easily, with JSON, YAML, Markdown, and JSONL alternatives"; "`--llms` flag: token-efficient command manifest in Markdown or JSON schema"; "Well-formed I/O: Schemas for arguments, options, environment variables, and output"; "Inferred types: generic type flow from schemas to `run` callbacks with zero manual annotations"; "Global options: `--format`, `--full-output`, `--help`, `--json`, `--update`, `--version` on every CLI for free"; "File-based commands"; "Standalone binaries"; "Light API surface: `Cli.create()`, `Cli.command()`, `.command()`, `.fs()`, and `.serve()`"; "Middleware: composable before/after hooks with typed dependency injection via `cli.use()`" — [README, Features](https://github.com/wevm/incur#features)
- Every incur CLI's `--help` lists built-in commands `completions`, `mcp add`, `skills add` and global options `--filter-output`, `--format <toon|json|yaml|md|jsonl>`, `--full-output`, `--json`, `--llms`, `--mcp` ("Start as MCP stdio server"), `--schema` ("Show JSON Schema for command"), `--token-count`, `--token-limit`, `--token-offset`, `--update`, `--version` — [README, Usage](https://github.com/wevm/incur#usage)
- Token-savings claim is a modelled table, not a measured benchmark: "The table below models a session with a 20-command CLI producing full output envelopes", showing cost $0.0325 (MCP + JSON) vs $0.0410 (one skill + JSON) vs $0.0131 (incur) — [README, Session savings](https://github.com/wevm/incur#session-savings)
- incur can also mount OpenAPI specs and MCP servers as commands ("Mount APIs as CLIs", "MCP command sources") and serve a CLI as an HTTP API / MCP over HTTP ("Serve CLIs as APIs") — [README](https://github.com/wevm/incur#mount-apis-as-clis)
- README "Agent Prompt" tells users to paste "Read github.com/wevm/incur and help me build a CLI with incur." into a coding agent — [README](https://github.com/wevm/incur#agent-prompt)

**Crust (chenxin-yan) - "for humans and agents"**
- README: "Crust is a TypeScript CLI framework for humans and agents. Define a command once with full type inference, and it runs as a CLI, packages as an agent skill, and can be exposed over MCP." — [repo](https://github.com/chenxin-yan/crust)
- Packages: `@crustjs/skills` ("Generate and install agent skills for AI coding assistants from Crust commands"), `@crustjs/mcp` ("Serve a Crust CLI as MCP tools over stdio"), `@crustjs/extensions` ("help, version, JSON I/O, schemas, search, prompts, confirmations, next steps, telemetry, and updates"), `@crustjs/testing`, `@crustjs/completion`, `@crustjs/man` — [README package table](https://github.com/chenxin-yan/crust#packages)
- Dedicated guide "Building CLIs for agents": "An agent runs your CLI like a script: it passes argv, reads stdout and stderr, and checks the exit code. It has no TTY for prompts and pays for every token it reads." It documents `jsonInput()` (`--input` JSON object, inline, `@path` or stdin), `json()` (`--json` prints the action's return value as one line of JSON; failures become one line of JSON on stderr with a `code`), `schema()` (JSON Schema and Markdown description; discovery via `--help`, `--llms`, and `schema <path>`), a `search` extension "for agents working with large CLIs", `nextSteps()`, and `.output(schema)` — [Crust agents guide](https://crustjs.com/docs/guide/agents.md), [docs index](https://crustjs.com/llms.txt)

**gunshi (kazupon) - "CLIs that people and AI agents use"**
- README: "Gunshi is a JavaScript command-line library, your strategist for CLIs that people and AI agents use." Feature: "Simple & AI agent friendly: Commands with simple APIs, output as JSON, and detects AI agents." — [repo](https://github.com/kazupon/gunshi)
- Docs: "`--json` is designed for AI agents first... When the command fails, the error tells the agent whether it can fix the input (`status`), why the command failed (`reason`), which argument is wrong (`field`), and which command to run next (`next`)" — [gunshi JSON Output guide](https://gunshi.dev/guide/essentials/json-output.md)
- Docs: "`gunshi/agent` provides a minimal utility, `getAgentProfile()`... It does not change Gunshi's behavior automatically... Detection itself is delegated to std-env... it is not a security boundary" — [gunshi AI Agent Detection](https://gunshi.dev/guide/advanced/ai-agent-detection.md)
- Version caveat: npm `latest` is 0.37.3 (2026-09-16) while GitHub releases run to `v1.0.0-rc.13` (2026-11-23). The docs site and README HEAD were read at HEAD, so the JSON-output and agent-detection features may exist only in the 1.0 release candidates — [npm registry](https://registry.npmjs.org/gunshi), [releases](https://github.com/kazupon/gunshi/releases)

**goke (remorses) - "the CLI framework for agents"**
- GitHub description: "simple, type safe, elegant command line framework. the CLI framework for agents" — [repo](https://github.com/remorses/goke)
- README features (quoted): "Zod type safety — pass a Zod schema to `.option()` and get automatic coercion, TypeScript inference, and help text for free. Works with Valibot, ArkType, or any Standard Schema library."; "CLI from any MCP server — `@goke/mcp` connects to an MCP server, discovers tools, and generates typed CLI commands automatically."; "MCP server in 2 lines — expose your entire CLI as an MCP server with `createMcpAction({ cli })`"; "Agent detection — `isAgent` and `detectAgent()`"; skill install via `npx -y skills add remorses/goke -g -y` — [README](https://github.com/remorses/goke#readme)

**Clerc (so1ve) - MCP plugin in v2 beta**
- README: "Typed CLI framework for Node.js 24+ (ESM). Define commands once for parsing, TypeScript types, help output, shell completions, and MCP." and "Generate shell tab completions, expose commands as MCP tools, or emit `man(7)` and Markdown docs from one CLI definition." — [repo](https://github.com/clercjs/clerc)
- `@clerc/plugin-mcp`: "Expose a Clerc CLI as a Model Context Protocol (MCP) server over stdio or Streamable HTTP. Runnable commands become typed MCP tools for clients like Claude Code, Cursor, and Claude Desktop, using your CLI's validation and middlewares." Per-command/flag metadata such as `meta: { mcp: { destructive: true } }` and `meta: { mcp: { enabled: false } }` — [plugin-mcp docs](https://clerc.so1ve.dev/packages/plugin-mcp.md)

**Bunli (AryaLabsHQ) - Bun-only**
- README lists "`@bunli/plugin-mcp` - MCP integration for agentic workflows" and "`@bunli/plugin-skills` - Generate agent SKILL.md files for your CLI" — [repo](https://github.com/AryaLabsHQ/bunli)
- npm description of `@bunli/plugin-mcp` is "create CLI commands from MCP tool schemas" (i.e. MCP-to-CLI direction, not CLI-to-MCP) — [npm registry](https://registry.npmjs.org/@bunli/plugin-mcp)
- `@bunli/core` engines: `bun >=1.0.0` only — [npm registry](https://registry.npmjs.org/@bunli/core)

**Stricli (Bloomberg) - docs only**
- README "AI Assistants" section: "The documentation site publishes an `llms.txt` index and a full-content `llms-full.txt` file... point it at one of these URLs... reference it from your project's agent instructions (such as `AGENTS.md`, `CLAUDE.md`, or `.cursor/rules`)." No other agent feature is mentioned in the README — [repo](https://github.com/bloomberg/stricli#ai-assistants)

**Optique (dahlia / Hong Minhee) - docs and repo-level agent files only**
- README contains zero occurrences of agent/MCP/llms/skill keywords (grep of raw README, 2026-12-10); the docs index lists shell completion, man pages, Markdown command references, command discovery, testing, and Zod/Valibot/Standard Schema integrations but no MCP, skill or JSON-output feature — [README](https://github.com/dahlia/optique), [optique.dev/llms.txt](https://optique.dev/llms.txt)

**trpc-cli (mmkal) - agent detection + JSON input**
- README: "Built-in prompts for missing positional arguments and options are enabled by default - but only when the caller looks like an interactive human: stdin is a TTY and no coding-agent environment (Claude Code, Codex, opencode - see `isAgent`) is detected. Piped input, CI, and agents get regular 'missing required argument' errors instead of a hanging prompt." — [README](https://github.com/mmkal/trpc-cli#readme)
- README: "Set `jsonInput: 'auto'` to make every command accept a `--json <json>` option supplying the complete procedure input as JSON"; README also notes "Breaking changes (while trpc-cli is at major version 0): in previous versions this option was called `--input [json]`" — [README](https://github.com/mmkal/trpc-cli#readme)

**Smaller / newer projects found by discovery (GitHub search "cli framework agents", 2026-12-10)**
- **Padrone** (gkurt): "Create type-safe, interactive CLI apps with Zod schemas"; `program.mcp()` "MCP server for AI assistants (Claude, Cursor, etc.) [experimental]"; `.tool()` "Vercel AI SDK tool definition"; ships a skill (`npx skills add gkurt/padrone`). 1 star, v3.0.0, 297 downloads/week — [repo](https://github.com/gkurt/padrone), [npm](https://registry.npmjs.org/padrone)
- **aclif** ("Agent CLI Framework: self-describing command-line tools for AI agents, built on oclif"): `discover --json`, `learn <provider> --json`, per-command `--schema`, one JSON envelope per command. It is closer to a multi-provider agent tool binary than a general framework: `@aclif/core` 1.6.0 depends on `jsforce`, `@googleapis/gmail`, `@googleapis/calendar`, `jsonwebtoken`, `@oclif/core` etc. 20 stars, 506 downloads/week — [repo](https://github.com/agent-cli-framework/aclif), [npm](https://registry.npmjs.org/@aclif/core)
- **Rune** (morinokami): "an agent-native CLI framework designed for the agentic era". `@rune-cli/rune` 0.3.3, last release 2026-05-13, last push 2026-08-01, 6 stars, 122 downloads/week; runtime deps `oxc-parser`, `rolldown`, `std-env` (implies a build step) — [repo](https://github.com/morinokami/rune), [npm](https://registry.npmjs.org/@rune-cli/rune)
- **Slipway** (thenavidm): "TypeScript framework for MCP servers and CLIs... Describe each tool once and Slipway ships both"; `agent-context` command prints "commands, flags, risk and exit codes as JSON"; "Two runtime dependencies: the official MCP SDK and Zod". 1 star, repo created 2026-10-04, last push 2026-10-05; the npm package named `slipway` is an unrelated 2017 package — [repo](https://github.com/thenavidm/slipway), [npm (unrelated)](https://registry.npmjs.org/slipway)
- **argsbarg** (bdombro): "builds a CLI, REST API, JSON-RPC server, and MCP server from explicit declarations"; Node 20+, Zod 4 peer, one runtime dep (`yaml`); v9.3.0, 1 star, 286 downloads/week — [repo](https://github.com/bdombro/argsbarg), [npm](https://registry.npmjs.org/argsbarg)

**"MCP to CLI" / "CLI to MCP" generators (adjacent, not frameworks for authoring a CLI)**
- **MCPorter** (openclaw / steipete): "a TypeScript runtime and command-line tool for discovering and calling Model Context Protocol servers... from a terminal, a script, or a generated standalone CLI"; `mcporter generate-cli`, `mcporter emit-ts`. v0.18.0 (2026-12-09), 5,157 stars, 389,493 downloads/week, engines `node >=24`, 11 runtime deps including commander, zod, rolldown — [repo](https://github.com/openclaw/mcporter), [npm](https://registry.npmjs.org/mcporter)
- **mcp-to-cli** (now at clavia-labs/mcp-to-cli, redirected from smithery-ai): "Connect to remote MCP servers from the command line"; v0.5.3, last release 2026-03-14, 12 stars, 21 downloads/week — [repo](https://github.com/clavia-labs/mcp-to-cli), [npm](https://registry.npmjs.org/mcp-to-cli)
- **oclif-plugin-mcp-server** (npjonath, community, not Salesforce): "automatically discovers commands and serves them through the Model Context Protocol"; v0.7.1, last release 2025-07-10, last push 2025-10-25 (stale, over a year old), 13 stars, 11,864 downloads/week; deps include express, cors, zod-to-json-schema — [repo](https://github.com/npjonath/oclif-plugin-mcp-server), [npm](https://registry.npmjs.org/oclif-plugin-mcp-server)
- goke's `@goke/mcp` and incur's "MCP command sources" do both directions inside a framework (see above) — [goke](https://github.com/remorses/goke#readme), [incur](https://github.com/wevm/incur#mount-apis-as-clis)

### Inferences
- The field splits into three tiers: (a) agent-first frameworks with generated agent surfaces (incur, Crust, goke; gunshi partially), (b) type-first frameworks that only help agents *author* (Stricli, Optique via llms.txt), (c) adapters and generators (MCPorter, oclif-plugin-mcp-server).
- Only incur and Crust cover all of: JSON output, schema introspection, MCP serving, skill generation and an `--llms` manifest from one command definition.
- The long tail (Padrone, Rune, Slipway, argsbarg, aclif) is single-author with single-digit-to-low-double-digit stars; unsuitable as a template foundation on maturity grounds alone.

### Gaps
- Bombshell: `@bomb.sh/args` (flag parser) and `@bomb.sh/tab` (completions) READMEs contain no agent/MCP/skill mentions; I could not confirm whether a Bombshell full "framework" with agent features exists. `https://bomb.sh/llms.txt` returned HTML rather than a text file.
- Bunli plugin READMEs under `packages/plugin-skills` and `packages/plugin-mcp` returned 404 at HEAD; feature detail for those plugins comes only from the root README and npm descriptions.
- No Hacker News / Reddit launch threads were retrieved; web search surfaced only third-party skill-directory listings for incur. Community reception is therefore not covered.
- No `commander`/`yargs` MCP adapter packages were found under the obvious names (`commander-mcp`, `yargs-mcp`, `@oclif/plugin-mcp`, `@oclif/plugin-mcp-server`, `@optique/mcp`, `@gunshi/plugin-mcp` are all 404 on npm); other names may exist.
- Vercel Labs "tui" (a terminal UI library that can double as an MCP server) appeared in one search summary but was not verified.

## For each: how are commands defined, what machine-readable surfaces exist, and what agent-facing documentation does the project publish?

### Takeaway
incur is Zod-schema-first with the widest machine-readable surface built in; Crust uses a typed builder with optional Standard Schema validation and adds surfaces as opt-in extensions; Stricli and Optique are type-first without schemas-as-contract and publish the best "author-side" docs (llms.txt + llms-full.txt), which Crust, gunshi and Clerc also publish.

### Cited Findings

| Framework | Command definition | JSON output | Schema / manifest export | MCP server | Skill generation | Completions | Agent docs published by the project |
|---|---|---|---|---|---|---|---|
| incur | `Cli.create(name, { args: z.object, options: z.object, output: z.object, run(c) })`; re-exports `z` | `--json`, `--format toon\|json\|yaml\|md\|jsonl` (TOON default) | `--llms` (Markdown or JSON Schema manifest), `--schema` per command | `--mcp` stdio, `mcp add`, MCP over HTTP | `skills add`; `/.well-known/agent-skills/index.json` when served | built-in `completions` | `AGENTS.md` and `SKILL.md` in repo root; no llms.txt found at `incur.dev` (404) |
| Crust | `defineCommand(...)`/`new Crust()` builder: `.args()`, `.flags()`, `.output(schema)`, `.action()`; Standard Schema for validation | `json()` extension (`--json`); JSON errors on stderr | `schema()` extension, `--llms`, `schema <path>`; `jsonInput()` (`--input`) | `@crustjs/mcp` (stdio) | `@crustjs/skills` | `@crustjs/completion` (bash, zsh, fish, PowerShell) | `llms.txt` (6 KB) + `llms-full.txt` (1.06 MB); `AGENTS.md` in repo |
| gunshi | Declarative object / `define({ name, args: { x: { type: 'string' } }, run })` using args-tokens | `jsonArgs` spread adds `--json`; structured errors | none found | none found | none found | `@gunshi/plugin-completion` (uses `@bomb.sh/tab`) | `llms.txt` (11.6 KB) + `llms-full.txt` (792 KB); `CLAUDE.md` in repo |
| goke | cac-style chained API with Zod/Standard Schema passed to `.option()` | not verified | not verified | `@goke/mcp` `createMcpAction({ cli })` | repo ships its own skill (`skills/goke/SKILL.md`); generation for user CLIs not verified | not verified | skill installable via `npx skills add remorses/goke` |
| Clerc v2 beta | `command("deploy <env>", { args, flags, run(ctx) })` with `Types.Enum(...)`, `String`, `Boolean` constructors | not verified | `@clerc/docgen` (man and Markdown) | `@clerc/plugin-mcp` (stdio or Streamable HTTP) | none found | `@clerc/plugin-completions` | `llms.txt` (1.25 KB) + `llms-full.txt` (101 KB); no agent files in repo root |
| Stricli | `buildCommand`/`buildApplication` with typed parameter specs and injected context (no schema library) | none built in | none found | none | none | `@stricli/auto-complete` | `llms.txt` (18.7 KB) + `llms-full.txt` (245 KB); no AGENTS.md in repo |
| Optique | Parser combinators (`object`, `option`, `argument`, `command`, `or`...); `@optique/zod`, Valibot and Standard Schema value parsers | none found | Markdown command reference, man pages | none | none (for user CLIs) | Bash, zsh, fish, PowerShell, Nushell | `llms.txt` (7.7 KB) + `llms-full.txt` (328 KB); repo has `AGENTS.md`, `CLAUDE.md`, `.agents/`, `.claude/`, `.claude-plugin/` (with `marketplace.json` and `skills`), `skills-lock.json`, plus an `AI_POLICY.md` |
| trpc-cli | tRPC (or oRPC) router procedures with Zod/Valibot/ArkType/Effect/TypeBox inputs; also plain exported functions | not verified as an output mode | `.toJSON()` documented | none found | none | via commander/others (not verified) | no agent files in repo root |
| Bunli | `defineCommand` with Zod / Standard Schema options | not verified (depends on `@toon-format/toon`, `yaml`) | not verified | `@bunli/plugin-mcp` (MCP tool schemas to CLI commands) | `@bunli/plugin-skills` | not verified | repo has `AGENTS.md`, `CLAUDE.md`, `.agents/`, `.claude/`, `skills/`; `bunli.dev/llms.txt` returns 404 |

Sources for the table rows:
- incur: definition and inference example, `--llms`, `--schema`, `--mcp`, skills discovery index — [README](https://github.com/wevm/incur#readme); repo root file listing — [GitHub contents API](https://api.github.com/repos/wevm/incur/contents)
- Crust: [agents guide](https://crustjs.com/docs/guide/agents.md), [docs index](https://crustjs.com/llms.txt), [llms-full.txt](https://crustjs.com/llms-full.txt), [repo](https://github.com/chenxin-yan/crust)
- gunshi: [JSON output](https://gunshi.dev/guide/essentials/json-output.md), [llms.txt](https://gunshi.dev/llms.txt), [llms-full.txt](https://gunshi.dev/llms-full.txt), [plugin-completion on npm](https://registry.npmjs.org/@gunshi/plugin-completion)
- goke: [README](https://github.com/remorses/goke#readme)
- Clerc: [plugin-mcp](https://clerc.so1ve.dev/packages/plugin-mcp.md), [llms.txt](https://clerc.so1ve.dev/llms.txt), [llms-full.txt](https://clerc.so1ve.dev/llms-full.txt)
- Stricli: [llms.txt](https://bloomberg.github.io/stricli/llms.txt), [llms-full.txt](https://bloomberg.github.io/stricli/llms-full.txt), [auto-complete on npm](https://registry.npmjs.org/@stricli/auto-complete)
- Optique: [llms.txt](https://optique.dev/llms.txt), [llms-full.txt](https://optique.dev/llms-full.txt), [AGENTS.md](https://github.com/dahlia/optique/blob/main/AGENTS.md), [repo root](https://github.com/dahlia/optique)
- trpc-cli: [README](https://github.com/mmkal/trpc-cli#readme)
- Bunli: [repo](https://github.com/AryaLabsHQ/bunli), [@bunli/core on npm](https://registry.npmjs.org/@bunli/core)

Additional detail:
- incur's `--schema` shows "the JSON Schema for a command's arguments, options, environment variables, and output"; combine with `--format json` for machine-readable output — [README, Command schema](https://github.com/wevm/incur#command-schema)
- incur's `c.agent` boolean is "true when stdout is not a TTY (piped or consumed by an agent)", i.e. a TTY check rather than environment-based agent detection — [README, Agent detection](https://github.com/wevm/incur#agent-detection)
- incur's own `SKILL.md` frontmatter: "incur is a TypeScript framework for building CLIs that work for both AI agents and humans. Use when creating new CLIs." — [SKILL.md](https://github.com/wevm/incur/blob/main/SKILL.md)
- Crust: "Skills and MCP each add one `.extend()`. Every path reads the same command snapshot, so a command declared once reaches all of them." — [agents guide](https://crustjs.com/docs/guide/agents.md)
- Crust `.output(schema)`: "TypeScript checks the action's return value... a mismatch at runtime fails with the `OUTPUT` code... when the schema library can produce JSON Schema, it reaches `schema`, MCP, and skills." — [agents guide](https://crustjs.com/docs/guide/agents.md)

### Inferences
- For "agents calling the CLI", incur gives the most for free (no opt-in), at the cost of opinionated defaults: TOON as the default output format, an output envelope, and auto-added built-in commands (`mcp add`, `skills add`, `--update`). Crust offers the same categories as explicit opt-ins, which fits a "few surprises" template better but needs more wiring.
- For "agents authoring the CLI", a published `llms-full.txt` exists for Stricli, Optique, Crust, gunshi and Clerc; incur instead relies on a very long README (47 KB) plus an installable `SKILL.md`.
- Optique is the only project found whose repo ships a Claude plugin marketplace manifest and an explicit AI contribution policy; these serve contributors to Optique and (probably) users via installable skills, but I did not read the skill contents.

### Gaps
- Whether goke, Clerc, Bunli and trpc-cli have a first-class JSON *output* mode was not verified.
- Whether any of these projects run an MCP documentation server was not found; none advertise one in the material read.
- Contents of Optique's `.claude-plugin/skills` and whether they are intended for end users were not read.
- incur's docs site URL was not identified (`incur.dev/llms.txt` returned 404; a Mintlify-hosted `mintlify.com/wevm/incur` page appeared in search but is not confirmed as official).

## For each: version, release dates, maturity, maintainers, stars, downloads, dependencies, runtime, ESM

### Takeaway
Stricli (1.3.0) and Optique (1.4.0) are the only post-1.0, zero-runtime-dependency options with seven-figure weekly downloads; incur is the popular agent-first choice but is pre-1.0 (0.12.1, 87 versions in about nine months, seven runtime deps); Crust is younger and smaller still (0.8.0, effectively one maintainer, Node >=24).

### Cited Findings

All rows: npm registry + npm downloads API + GitHub API, read 2026-12-10. "nvers" is the count of published versions including prereleases.

| Package | Latest | First publish | Latest publish | Pre-1.0? | nvers | Maintainers | Stars | Weekly downloads | Runtime deps | Engines | ESM (`type: module`) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| [incur](https://registry.npmjs.org/incur) | 0.12.1 | 2026-02-26 | 2026-12-09 | yes | 87 | wevm org (npm: jmoxey, awkweb; top committers jxom 125, tmm 62) | [654](https://github.com/wevm/incur) | [760,118](https://api.npmjs.org/downloads/point/last-week/incur) | 7: zod, yaml, tokenx, @toon-format/toon, @cfworker/json-schema, @scalar/openapi-types, @modelcontextprotocol/server | node >=22 | yes |
| [@crustjs/core](https://registry.npmjs.org/@crustjs/core) | 0.8.0 | 2026-02-18 | 2026-12-10 | yes | 41 | individual (chenxin-yan; 849 of the human commits) | [417](https://github.com/chenxin-yan/crust) | [11,187](https://api.npmjs.org/downloads/point/last-week/@crustjs/core) | 1: @crustjs/utils; peer: typescript | node >=24, bun >=1.4.0 | yes |
| [gunshi](https://registry.npmjs.org/gunshi) | 0.37.3 (1.0.0-rc.13 on GitHub) | 2025-02-24 | 2026-09-16 | yes | 110 | individual (kazupon) | [479](https://github.com/kazupon/gunshi) | [555,215](https://api.npmjs.org/downloads/point/last-week/gunshi) | 0 | node >=22 | yes |
| [goke](https://registry.npmjs.org/goke) | 6.20.0 | 2020-06-06 (package name predates the current project; repo created 2026-01-29) | 2026-12-01 | no (6.x) | n/a | individual (remorses) | [62](https://github.com/remorses/goke) | [52,716](https://api.npmjs.org/downloads/point/last-week/goke) | 0 | node >=18 | not checked |
| [clerc](https://registry.npmjs.org/clerc) | 2.0.0-beta.6 (a beta is the `latest` dist-tag) | 2022-09-10 | 2026-12-08 | beta of 2.0 | 136 | individual (so1ve), clercjs org | [226](https://github.com/clercjs/clerc) | [30,142](https://api.npmjs.org/downloads/point/last-week/clerc) | 3: @clerc/ui, @clerc/theme, fast-string-width | node >=24 | yes |
| [@bunli/core](https://registry.npmjs.org/@bunli/core) | 0.9.1 | 2025-06-17 | 2026-04-09 | yes | 20 | AryaLabsHQ org | [96](https://github.com/AryaLabsHQ/bunli) | [32,285](https://api.npmjs.org/downloads/point/last-week/@bunli/core) | 9 incl. zod, yaml, @toon-format/toon, better-result, debug | **bun >=1.0.0 only** | yes |
| [@stricli/core](https://registry.npmjs.org/@stricli/core) | 1.3.0 | 2024-09-30 | 2026-07-16 | no | 17 | company (Bloomberg; npm: bloomberg-oss, molisani) | [1,123](https://github.com/bloomberg/stricli) | [1,929,882](https://api.npmjs.org/downloads/point/last-week/@stricli/core) | 0 | none declared | yes |
| [@optique/core](https://registry.npmjs.org/@optique/core) | 1.4.0 | 2025-08-19 | 2026-11-19 | no | 1,056 (mostly dev builds) | individual (hongminhee / dahlia) | [750](https://github.com/dahlia/optique) | [1,478,311](https://api.npmjs.org/downloads/point/last-week/@optique/core) | 0 | node >=20, bun >=1.2, deno >=2.3 | yes |
| [trpc-cli](https://registry.npmjs.org/trpc-cli) | 0.17.1 | 2024-05-22 | 2026-10-01 | yes | 59 | individual (mmkal) | [379](https://github.com/mmkal/trpc-cli) | [328,146](https://api.npmjs.org/downloads/point/last-week/trpc-cli) | 1: commander; peers: zod, effect, valibot, @orpc/server, @trpc/server, @valibot/to-json-schema | node >=18 | yes |
| [@crustjs/mcp](https://registry.npmjs.org/@crustjs/mcp) | 0.3.1 | 2026-09-23 | 2026-12-10 | yes | n/a | chenxin-yan | (crust repo) | [1,252](https://api.npmjs.org/downloads/point/last-week/@crustjs/mcp) | @crustjs/utils, @modelcontextprotocol/server | node >=24, bun >=1.4 | n/a |
| [@crustjs/skills](https://registry.npmjs.org/@crustjs/skills) | 0.8.0 | 2026-02-25 | 2026-12-10 | yes | 47 | chenxin-yan | (crust repo) | [1,963](https://api.npmjs.org/downloads/point/last-week/@crustjs/skills) | @crustjs/style, utils, prompts, progress | node >=24, bun >=1.4 | yes |
| [@clerc/plugin-mcp](https://registry.npmjs.org/@clerc/plugin-mcp) | 2.0.0-beta.6 | 2026-11-23 | 2026-12-08 | beta | n/a | so1ve | (clerc repo) | [255](https://api.npmjs.org/downloads/point/last-week/@clerc/plugin-mcp) | @modelcontextprotocol/node, @modelcontextprotocol/server | node >=24 | n/a |
| [@bunli/plugin-skills](https://registry.npmjs.org/@bunli/plugin-skills) | 0.1.0 | 2026-03-27 | 2026-03-27 | yes | n/a | bunli | (bunli repo) | [22](https://api.npmjs.org/downloads/point/last-week/@bunli/plugin-skills) | @bunli/core, zod | none declared | n/a |
| [@bunli/plugin-mcp](https://registry.npmjs.org/@bunli/plugin-mcp) | 0.2.5 | 2026-01-30 | 2026-04-07 | yes | 12 | bunli | (bunli repo) | [37](https://api.npmjs.org/downloads/point/last-week/@bunli/plugin-mcp) | @bunli/core, better-result | none declared | yes |

Other facts:
- incur release cadence: 0.8.0 (2026-11-17), 0.9.0 (2026-11-18), 0.10.0 (2026-11-24), 0.11.0 (2026-11-26), 0.12.1 (2026-12-09), i.e. five minor versions in about three weeks — [incur releases](https://github.com/wevm/incur/releases)
- incur licence MIT; Stricli Apache-2.0; Optique, Crust, gunshi, Clerc, Bunli MIT; trpc-cli and goke report no SPDX-detected licence via the GitHub API — [GitHub API, e.g. wevm/incur](https://api.github.com/repos/wevm/incur), [mmkal/trpc-cli](https://api.github.com/repos/mmkal/trpc-cli), [remorses/goke](https://api.github.com/repos/remorses/goke)
- Bunli's last npm release of `@bunli/core` was 2026-04-09 (eight months before this research) though the repo was pushed 2026-11-16 — [npm](https://registry.npmjs.org/@bunli/core), [repo](https://github.com/AryaLabsHQ/bunli)

### Inferences
- Stricli's and Optique's high download counts relative to their stars suggest they are pulled in transitively by widely used CLIs; I did not identify which.
- incur's 760k weekly downloads within ten months, backed by the wevm organisation (maintainers of viem/wagmi), makes it the de facto agent-first choice, but its seven runtime deps (including an MCP SDK and an OpenAPI types package) conflict with a "few or zero runtime dependencies" preference.
- Clerc v2 (Node >=24, beta tagged as `latest`) and Crust (Node >=24) both meet Node 26; Bunli is excluded by being Bun-only.

### Gaps
- Which Zod major incur pins as a hard dependency (versus the template's exact-pinned Zod 4) was not checked; because incur re-exports `z`, a mismatch could mean two Zod copies.
- Whether trpc-cli's peer dependencies (including `effect`) are all marked optional via `peerDependenciesMeta` was not checked; with pnpm strict peers and "Effect is not installed" this matters.
- Install sizes and transitive dependency counts were not measured.
- goke's ESM status, licence and version count were not checked.

## For each: type-safety quality and testability

### Takeaway
All the serious candidates infer handler types from the command definition and offer in-process execution; Stricli, Crust, Clerc and Optique document explicit injected-context or in-memory-terminal testing, while incur's README does not document a test entry point (its inference is documented and type-tested internally).

### Cited Findings
- incur: "Schemas flow through generics so `run` callbacks, `output`, and `cta` commands are all fully inferred with zero manual annotations"; even `cta.commands` is typed to the union of registered command names — [README, Inferred types](https://github.com/wevm/incur#inferred-types)
- incur's own contributor rules: "`exactOptionalPropertyTypes` is enabled in tsconfig"; "Never fall back to `any` in callback signatures"; "No `any` leakage — Zod schemas may use `z.ZodObject<any>` as a generic bound, but inferred types flowing to user-facing callbacks must be narrowed via `z.output<typeof schema>`"; "Type tests in `.test-d.ts` — use vitest's `expectTypeOf`" — [AGENTS.md](https://github.com/wevm/incur/blob/main/AGENTS.md)
- incur exposes `.serve()` (process entry) and `cli.fetch` (HTTP handler); the README's keyword scan found no section on testing or on avoiding `process.exit` — [README](https://github.com/wevm/incur#readme)
- Crust: three documented test layers: `app.run()` ("a typed path and input" returning "the action's typed result or error", with `outcome.stdout`, `outcome.status`, `outcome.result`), `captureExecute()` ("what a terminal user sees, and the exit code") and `runInteractive()` (prompts on a fake terminal); the docs examples use `bun:test` — [Crust testing guide](https://crustjs.com/docs/guide/testing.md)
- Crust Contexts: "Share dependencies across commands with lazy setup, automatic cleanup, and test replacements" — [Crust docs index](https://crustjs.com/llms.txt)
- Stricli: "Stricli commands are designed to run with a provided context, which makes it easier to write isolated tests"; `run(app, inputs, context)` with a mock context, or import the command implementation function directly; "Stricli currently uses `vitest` for its own tests" — [Stricli testing docs](https://bloomberg.github.io/stricli/docs/testing.md)
- Optique: dedicated `@optique/testing` package with entry points `/parser`, `/run`, `/discover`, `/cli`, layered from pure parse results to a child-process CLI — [Optique testing docs](https://optique.dev/concepts/testing.md)
- Optique describes itself as "Type-safe combinatorial CLI parser for TypeScript" with value parsers for Zod, Valibot and any Standard Schema validator — [repo](https://github.com/dahlia/optique), [docs index](https://optique.dev/llms.txt)
- Clerc: "Test CLIs in memory with `app.run(argv, { terminal })` and `createMemoryTerminal()`" (configurable env, cwd, stdin, isTTY, columns; `stdoutText()`, `stderrText()`); docs examples use Vitest — [Clerc testing guide](https://clerc.so1ve.dev/guide/testing.md)
- gunshi: "Declarative & Type Safe: Configure commands declaratively with full TypeScript support and type-safe argument parsing by args-tokens"; docs list a "Plugin Testing" guide — [README](https://github.com/kazupon/gunshi), [llms.txt](https://gunshi.dev/llms.txt)
- trpc-cli: README has "Testing your CLI" and "Testing" sections; warns "Unions and intersections should also work as expected, but make sure to test them thoroughly, especially if they are deeply-nested" and "JSON schema representations are not in general perfect 1-1 mappings with every validator library's API, so some procedures may default to use the JSON `--json` option instead" — [README](https://github.com/mmkal/trpc-cli#readme)

### Inferences
- For a Vitest-based template, Stricli (injected context, Vitest used upstream), Clerc (memory terminal, Vitest examples) and Optique (`@optique/testing`) have the clearest documented no-`process.exit` test paths. Crust's `app.run()` is framework-agnostic but its docs default to `bun:test`.
- incur has the strongest *stated* type discipline (type tests, no `any` leakage, `exactOptionalPropertyTypes` on in its own repo), but that describes its internals; behaviour of its public types under a consumer's strict flags was not documented in what I read.
- Stricli and gunshi do not use a schema library, so there is no single Zod schema to reuse for output validation or MCP export; Optique supports Zod only as value parsers per option, not as the command contract.

### Gaps
- No project documents behaviour under TypeScript 7 (the Go-based compiler) or under specific strict flags such as `noUncheckedIndexedAccess`/`exactOptionalPropertyTypes` for consumers; none was tested here.
- Whether incur's `.serve()` calls `process.exit` and whether it accepts injected argv/stdout for in-process tests was not verified (likely documented in the API reference, which I did not locate).
- Use of `as`/`any` in user-facing code paths was not audited in any source tree.
- goke, Bunli and gunshi testing ergonomics for application commands were not read in detail.

## For each: main trade-offs and risks

### Takeaway
The agent-first frameworks trade maturity and dependency weight for features: incur is fast-moving and pre-1.0, Crust is essentially one maintainer and under a year old; the stable zero-dependency options (Stricli, Optique) would require the template to hand-build JSON output, schema export, MCP and skills.

### Cited Findings
- incur: 87 published versions since 2026-02-26 and minor bumps every few days in November 2026; pre-1.0 so minors may break — [npm](https://registry.npmjs.org/incur), [releases](https://github.com/wevm/incur/releases)
- incur: seven runtime dependencies, including `@modelcontextprotocol/server`, `@scalar/openapi-types`, `@cfworker/json-schema`, `tokenx`, `@toon-format/toon`, `yaml` and its own `zod` — [npm](https://registry.npmjs.org/incur)
- incur: default output is TOON, not JSON ("token-efficient default format") and the built-in surface includes `--update` and standalone-binary/installer machinery, some of it Bun-based ("Bun treats a CLI default export with `fetch` as a server, so standalone builds import the entry through a side-effect-only wrapper") — [README](https://github.com/wevm/incur#features), [AGENTS.md](https://github.com/wevm/incur/blob/main/AGENTS.md)
- incur: the "3x fewer tokens" figure is from a modelled session, per the README's own wording — [README, Session savings](https://github.com/wevm/incur#session-savings)
- Crust: one dominant contributor (chenxin-yan 849 commits; next human contributor 2); repo created 2026-02-12; 0.8.0; `@crustjs/mcp` first published 2026-09-23; listed users are the author's own project and one third party (Nia) — [contributors API](https://api.github.com/repos/chenxin-yan/crust/contributors), [repo](https://github.com/chenxin-yan/crust)
- Crust: functionality is split over many `@crustjs/*` packages (core, extensions, skills, mcp, testing, completion, man, style, prompts, store...), each exact-pinned separately; `@crustjs/tui` is Bun-only — [README package table](https://github.com/chenxin-yan/crust#packages)
- gunshi: single maintainer; agent features appear tied to an unreleased 1.0 (rc.13 as of 2026-11-23, npm `latest` still 0.37.3) — [releases](https://github.com/kazupon/gunshi/releases), [npm](https://registry.npmjs.org/gunshi)
- Clerc: v2 is in beta with a beta published under the `latest` tag; single maintainer; `@clerc/plugin-mcp` first published 2026-11-23 — [npm clerc](https://registry.npmjs.org/clerc), [npm plugin-mcp](https://registry.npmjs.org/@clerc/plugin-mcp)
- Bunli: Bun-only engines; 96 stars; plugin-skills has 22 weekly downloads and a single 0.1.0 release — [npm @bunli/core](https://registry.npmjs.org/@bunli/core), [npm plugin-skills](https://registry.npmjs.org/@bunli/plugin-skills)
- trpc-cli: major version 0 with acknowledged breaking renames; requires modelling the CLI as a tRPC/oRPC router; depends on commander — [README](https://github.com/mmkal/trpc-cli#readme), [npm](https://registry.npmjs.org/trpc-cli)
- Stricli: last release 2026-07-16 (about five months before this research), 17 versions in total; company-backed — [npm](https://registry.npmjs.org/@stricli/core)
- Optique: single maintainer; 1.x with releases through 2026-11-19 — [npm](https://registry.npmjs.org/@optique/core)

### Inferences
- Lock-in is highest with incur (output envelope, TOON default, built-in commands, schema-first API re-exporting its own `z`) and trpc-cli (router model); lowest with Stricli and Optique, whose command functions are plain typed functions.
- A template that wants both top criteria could plausibly pair a stable typed core (Stricli or Optique) with hand-rolled `--json` and a small schema/skill export, or accept incur's churn in exchange for the full agent surface. Crust is the middle path (opt-in surfaces, minimal deps in core) but carries the highest bus-factor risk.
- Slow release cadence at Stricli may indicate stability rather than neglect (repo pushed 2026-12-01), but this is an interpretation.

### Gaps
- No independent benchmarks or third-party reviews of token efficiency or agent success rates for any framework were found.
- Breaking-change history (changelogs) for incur, Crust and gunshi was not read in detail.
- Security posture (provenance, signed releases) not checked for any package.

## Which established libraries have added agent-oriented features or documentation in 2025-2026?

### Takeaway
None of commander, yargs, oclif, citty, cac or Clipanion ships an agent runtime feature (JSON help, MCP, skills generation) that I could find; the only changes are contributor/agent documentation: citty added `AGENTS.md`/`CLAUDE.md` and cac added a `skills/` directory with an installable skill.

### Cited Findings
- citty: repo root contains `AGENTS.md` and `CLAUDE.md`; `AGENTS.md` describes project structure and states "Keep `AGENTS.md` updated with project information"; first commit touching `AGENTS.md` dated 2026-03-15. This is guidance for agents working on citty itself — [AGENTS.md](https://github.com/unjs/citty/blob/main/AGENTS.md), [repo](https://github.com/unjs/citty)
- cac: repo contains `skills/cac/SKILL.md`, `skills/cac/references/*.md` (basic-usage, command-options, etc.) and `skills/GENERATION.md` — [cac skills directory](https://github.com/cacjs/cac/tree/main/skills)
- commander (15.1.0, 2026-11-07, engines node >=22.12, zero deps, 825.8M downloads/week): README has no agent/MCP/llms/skill mention; no agent instruction files in repo root; none of the latest 40 GitHub releases mention agent, MCP, llms, skill or JSON help — [npm](https://registry.npmjs.org/commander), [Readme](https://github.com/tj/commander.js/blob/master/Readme.md), [releases](https://github.com/tj/commander.js/releases)
- yargs (18.2.1, 2026-12-08, 417.6M downloads/week, 6 deps): same negative result for README, repo root and latest 40 releases; `yargs.js.org/llms.txt` returns 404 — [npm](https://registry.npmjs.org/yargs), [repo](https://github.com/yargs/yargs), [releases](https://github.com/yargs/yargs/releases)
- oclif (`@oclif/core` 5.1.17, 2026-12-07, 18.5M downloads/week, 18 runtime deps, no `type: module`): no agent keywords in README or the latest 40 releases; `oclif.io/llms.txt` returns 404; no official MCP plugin on npm under `@oclif/plugin-mcp` or `@oclif/plugin-mcp-server` (both 404). The only MCP plugin found is the community `oclif-plugin-mcp-server` (last release 2025-07-10) — [npm @oclif/core](https://registry.npmjs.org/@oclif/core), [releases](https://github.com/oclif/core/releases), [community plugin](https://github.com/npjonath/oclif-plugin-mcp-server)
- Clipanion (4.0.0-rc.4, last published 2024-09-06, last push 2024-09-06, 7.5M downloads/week): no activity in 2025-2026 and no agent features; flag as stale — [npm](https://registry.npmjs.org/clipanion), [repo](https://github.com/arcanis/clipanion)
- citty (0.2.2, 2026-04-01, zero deps, 50.3M downloads/week) and cac (7.1.1, 2026-11-20, zero deps, 74.7M downloads/week): no agent keywords in README or latest 40 releases — [npm citty](https://registry.npmjs.org/citty), [npm cac](https://registry.npmjs.org/cac)
- Other typed incumbents checked with no agent mentions in README: cmd-ts (0.15.0, 2026-02-12), cleye (2.7.0, 2026-09-19), @drizzle-team/brocli (0.12.1, 2026-09-04), @boneskull/bargs (4.1.0, 2026-02-03); `@effect/cli` (0.77.2) requires Effect and is excluded by the stack constraint — [cmd-ts](https://github.com/Schniz/cmd-ts), [cleye](https://github.com/privatenumber/cleye), [brocli](https://github.com/drizzle-team/brocli), [bargs](https://github.com/boneskull/bargs), [@effect/cli on npm](https://registry.npmjs.org/@effect/cli)
- oclif-based agent tooling exists downstream rather than upstream: aclif ("built on oclif") — [repo](https://github.com/agent-cli-framework/aclif)

### Inferences
- The established libraries have treated agent support as out of scope; agent-facing features in this ecosystem have come from new frameworks and from adapters (e.g. `@bomb.sh/tab` supplying completions to cac/citty/commander, community MCP plugins).
- oclif's long-standing `--json` flag convention and command manifest (`oclif.manifest.json`) are agent-usable but predate 2025 and are not marketed as agent features; I did not re-verify them in this pass.

### Gaps
- The release-notes scan covered only the latest 40 GitHub releases per repo and a keyword filter; an agent-related change described in other words, or recorded only in a CHANGELOG file, would be missed.
- Commander's and yargs's documentation sites beyond the README were not searched; `citty.unjs.io/llms.txt` returned an HTML page, so whether UnJS docs publish a real llms.txt is unconfirmed.
- Salesforce-specific MCP work built on oclif (e.g. inside the Salesforce CLI) was not investigated.
