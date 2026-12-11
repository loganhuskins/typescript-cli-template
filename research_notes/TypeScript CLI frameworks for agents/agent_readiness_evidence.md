# LLM coding agent readiness of TypeScript libraries and CLI frameworks: evidence and comparison digest (as of 2026-12-10)

Reading notes for the report writer:

- Each finding is tagged with evidence strength: **[measured]** (controlled experiment or dataset study), **[vendor-measured]** (numbers published by a party with a stake), **[opinion]** (practitioner or maintainer argument, no data), **[docs]** (a project's own documentation).
- Each finding is also tagged with how I saw it: **(read)** means I fetched the page itself; **(snippet)** means I only saw a search-engine summary of it and did not open the primary. Treat (snippet) numbers as needing a check before they are quoted in a final report.
- The headline gap: I found **no controlled study of coding agents using any TypeScript CLI framework**, and **no independent (non-maintainer) comparison that analyses type inference across these frameworks**. Almost everything framework-specific below is maintainer-authored or generic blog content. The agent-readiness criteria are therefore supported by evidence from other domains (Python libraries, Next.js, an ML-style teaching language) and transferred by inference.

## 1. Which library properties help coding agents produce correct code?

### Takeaway
The best-supported criteria are (a) a type checker in the loop with detailed error messages, and (b) getting current, version-matched docs into the agent's context without requiring the agent to decide to look. Popularity/training coverage and version churn have solid measured support as risk factors, but only in Python. Small API surface, "one way to do it", and explicitness-over-magic are plausible and widely asserted but I found no measurement of them.

### Cited Findings

Criteria list, each with source and strength:

**C1. Static types and compile-time errors as a feedback loop — moderate evidence, small studies, not TypeScript-specific**
- [measured] (read) Krishnamurthi (Brown) and Flatt (Utah), "Type-Error Ablation and AI Coding Agents", arXiv 1 Jun 2026: agents repairing single-error programs in Shplait (an ML-style language) under four conditions: type checker off/tests only, and three levels of type-error detail. Success rates, qwen2.5-coder:14b via aider: untyped 33.5%, min 41.7%, proximate 47.8%, all 52.8% (trend p = 2.6e-8). claude-haiku-4.5: 92.8 / 93.3 / 94.2 / 95.7%. claude-haiku-4.5 on obfuscated programs: 62.8 / 54.0 / 65.8 / 69.7% (a non-monotonic dip at "min"). — [arXiv 2606.01522](https://arxiv.org/html/2606.01522v1)
- [measured] (read) Same paper: of 872 type-correct final submissions, 854 (97.9%) also passed all semantic tests. — [arXiv 2606.01522](https://arxiv.org/html/2606.01522v1)
- [measured] (read) Same paper's own caveats: "This work must be considered very preliminary"; results "can in no way be considered generalizable"; one language, 10 small programs with 6 single-error variants each; the untyped condition changes two variables at once. The gain for the strong model is only ~3 points. — [arXiv 2606.01522](https://arxiv.org/html/2606.01522v1)
- [measured] (snippet) Kjellberg et al., "From LLMs to Agents in Programming: The Impact of Providing an LLM with a Compiler" (Jan 2026): giving an agent gcc access cut syntax errors by 75% and undefined-reference errors by 87% on tasks where agents beat baselines; the authors note compiler errors can sometimes mislead about the actual cause. — [arXiv 2601.12146](https://arxiv.org/pdf/2601.12146)
- [measured] (snippet) "Type-Constrained Code Generation with Language Models" (Apr 2025; older source): LLMs frequently emit TypeScript with typing errors; constraining decoding with types reduced compilation errors by more than half on HumanEval and MBPP. — [arXiv 2504.09246](https://arxiv.org/pdf/2504.09246)
- [measured] (snippet) Counter-signal from an industry case study on a mixed Python/TypeScript monorepo (arXiv 2607.13080, 2026): Python-dominant commits had a higher first-pass rate than TypeScript ones (48.4% vs 41.7% under Opus); the paper's explanation is that the compiler surfaces errors inside the loop. This does not show types make agents more correct on the first attempt. — [arXiv 2607.13080](https://arxiv.org/pdf/2607.13080)
- [measured] (read, abstract only) Lee, Ul Hassan, Hindle, "Mining Type Constructs Using Patterns in AI-Generated Code" (20 Feb 2026): in TypeScript projects "AI agents are 9x more prone to use the 'any' keyword" than humans and use type-check-bypassing constructs more often, yet agentic PRs had 1.8x higher acceptance. — [arXiv 2602.17955](https://arxiv.org/abs/2602.17955)

**C2. Quality and detail of error messages — moderate evidence**
- [measured] (read) Krishnamurthi and Flatt: "more detailed error messages generally improve an agent's ability to fix type errors" (monotonic trend for both models in the non-obfuscated runs; see numbers in C1). — [arXiv 2606.01522](https://arxiv.org/abs/2606.01522)
- [vendor-measured, no numbers in text] (read) Anthropic, "Writing effective tools for agents — with agents" (11 Sep 2025): "you can prompt-engineer your error responses to clearly communicate specific and actionable improvements", preferring examples of correctly formatted input over opaque codes or tracebacks; "Even small refinements to tool descriptions can yield dramatic improvements". The post reports held-out-test gains for Claude-optimised Slack and Asana tools in charts without numeric figures in the text. This is about tools agents call, not libraries agents write against. — [Anthropic Engineering](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [docs] (read) A known cost of deep generic inference is worse error text: the `@commander-js/extra-typings` README says "the generics lead to some noisy types visible in editor and errors". — [extra-typings README v15.0.0](https://cdn.jsdelivr.net/npm/@commander-js/extra-typings@15.0.0/README.md)

**C3. Docs in context (AGENTS.md index, llms.txt, MCP doc servers, skills) — one strong vendor measurement, otherwise thin**
- [vendor-measured] (read) Vercel (Jude Gao, 27 Jan 2026), evals on Next.js 16 APIs absent from training data (`connection()`, `'use cache'`, `cacheLife()`, `cacheTag()`, `forbidden()`, `unauthorized()`, `proxy.ts`, async `cookies()`/`headers()`, `after()`, `updateTag()`, `refresh()`): baseline no docs 53%; skill with default behaviour 53% (+0); skill with explicit instructions to use it 79%; compressed docs index in AGENTS.md 100%. Stated reason: with AGENTS.md "there's no moment where the agent must decide" to look something up. The post does not state the number of tests, the agent, or the model. — [Vercel blog](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)
- [measured] (read, abstract only) Gloaguen et al. (authors associated with ETH Zurich per secondary summaries; affiliation not on the abstract page), "Evaluating AGENTS.md" (12 Feb 2026, v3 29 Sep 2026): repository context files do "not generally improve task success rates" while "increasing inference cost by over 20% on average"; repository overviews did not help; context files are useful for specifying non-standard practices. — [arXiv 2602.11988](https://arxiv.org/abs/2602.11988)
- [vendor-measured] (snippet) llms.txt usage: Ahrefs analysed 137K sites and reported 97% of llms.txt files received zero traffic in May 2026; AI agents were 10.5% of requesters. An Optimizely summary says Claude Code was the second most frequent named fetcher in Ahrefs' data. These are web-traffic measurements, not measurements of code correctness. — [Ahrefs](https://ahrefs.com/blog/llmstxt-study/); [Optimizely](https://www.optimizely.com/field-notes/articles/does-llms-txt-work/)
- [docs] (snippet) Context7 (Upstash) offers version-pinned docs retrieval (`/owner/library@version`) and a library benchmark, but publishes no controlled with/without pass rates that I found. — [Context7](https://context7.com/docs/enterprise)

**C4. Popularity and training-data coverage — measured in Python, not for JS CLI libraries**
- [measured] (snippet) Twist et al., "LLMs Love Python" (Mar 2025, later retitled "A Study of LLMs' Preferences for Libraries and Programming Languages"; older source): across eight LLMs, models "heavily favour well established libraries over high-quality alternatives"; NumPy used unnecessarily in up to 48% of cases (another listing says 45%). This measures what models choose, not whether the chosen code is more correct. — [arXiv 2503.17181](https://arxiv.org/abs/2503.17181)
- [measured] (snippet) Survey of low-resource programming languages: generation quality is consistently higher on high-resource languages; a 2026 paper adds that performance "is not solely determined by popularity". This is language-level, not library-level. — [arXiv 2410.03981](https://arxiv.org/html/2410.03981v3); [arXiv 2606.16827](https://arxiv.org/pdf/2606.16827)
- [opinion] (snippet) "Challenges and Paths Towards AI for Software Engineering" (Mar 2025): for custom or rarely seen libraries "many functions appear only a few times", so models "may struggle to write common primitives". — [arXiv 2503.22625](https://arxiv.org/pdf/2503.22625)

**C5. API stability and version churn versus training-data staleness — measured in Python**
- [measured] (read, abstract only) GitChameleon 2.0 (Misra et al., Jul 2025): 328 version-conditioned Python completion problems with executable tests; "enterprise models achieving baseline success rates in the 48-51% range". The abstract says RAG and agents were evaluated but gives no numbers for them. — [arXiv 2507.12367](https://arxiv.org/abs/2507.12367)
- [measured] (snippet) Wang et al., "LLMs Meet Library Evolution" (Jun 2024; older source): seven LLMs, 145 API mappings from eight Python libraries, 28,125 prompts; models keep producing deprecated API usage; prompt-level fixes (REPLACEAPI, INSERTPROMPT) mitigate. — [arXiv 2406.09834](https://arxiv.org/abs/2406.09834)
- [measured] (snippet) LibEvolutionEval (Dec 2024; older): generated code can be right for one library version and wrong for another. A 2026 benchmark of 270 real updates across eight Python libraries covers deprecation, modification and addition. — [arXiv 2412.04478](https://www.arxiv.org/pdf/2412.04478); [arXiv 2604.09515](https://arxiv.org/html/2604.09515)
- [docs] (read) A concrete churn hazard in the candidate set: `@commander-js/extra-typings` must be installed at the same major.minor as `commander`, and the current line requires Node >= 22.12 and TypeScript >= 5.0. — [extra-typings README v15.0.0](https://cdn.jsdelivr.net/npm/@commander-js/extra-typings@15.0.0/README.md)

**C6. Schema-first, declarative API with one source of truth for types and parsing — opinion and maintainer argument only**
- [opinion/docs] (read) Stricli (Bloomberg) docs argue that incremental method chaining makes end-to-end static typing "almost impossible" and risks compile-time and runtime types drifting; it prefers types derived from the implementation. — [Stricli alternatives](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)
- [opinion] (read) Hong Minhee (Optique author): in commander/yargs "the type safety is bolted on rather than built in"; "TypeScript can't help you because the types don't reflect the actual constraints". — [dev.to, 6 Jan 2026](https://dev.to/hongminhee/building-cli-apps-with-typescript-in-2026-5c9d)

**C7. Explicitness versus magic (decorators, file-system routing, plugins, codegen) — opinion only**
- [opinion/docs] (read) Stricli docs object to oclif's plugin system relying on "file-system access and custom module resolution" as conflicting with a no-magic principle, and note oclif's and Clipanion's class-based command definitions force loading every command module. The page was written for human maintainability and startup cost, not agent performance. — [Stricli alternatives](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)

**C8. Fast test and type-check loop — indirect evidence**
- [measured] (snippet) Krishnamurthi and Flatt frame the type checker as a faster candidate-repair check than running tests. — [arXiv 2606.01522](https://arxiv.org/html/2606.01522v1)
- [vendor-measured] (snippet) TypeScript 7.0 (native Go port) reached GA 8 Jul 2026; Microsoft cites 7.7x to 11.9x compile-time gains; Prisma reported a monorepo check going from ~74s to ~24s. — [TypeScript 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7.0/); [Prisma blog](https://www.prisma.io/blog/typescript-7-native-compiler-faster-type-checking)

**C9. Small API surface — no direct evidence found** (see Gaps).

### Inferences
- The typed-feedback result is strongest for weak models (+19 points for a 14B local model) and marginal for a capable one (+3 points). For frontier agents in late 2026, the practical value of precise types is probably less "can the agent fix it" and more "does the wrong program get rejected before tests run"; the 97.9% type-correct-implies-test-passing figure supports that, but only for single-error ML-style programs.
- The `any` finding (9x) suggests a criterion that follows from C1: a library whose handler arguments are fully inferred removes the occasions where an agent would reach for `any` or a cast. A library that returns loosely typed results invites exactly the escape hatch agents overuse. This is my inference; no study links the two.
- Vercel's result and the ETH result are compatible: generic repository overviews do not help, while a compact index of version-matched API docs for APIs the model has not seen helps a great deal. For a library, that argues for shipping docs with the package (or a small index pointing at them) over relying on a skill being triggered or an llms.txt being fetched.
- No evidence supports llms.txt improving code correctness. The only data is that few clients fetch it, with coding agents among the ones that do.

### Gaps
- No study measures agent success as a function of API surface size, "one way to do it", decorators, file-system routing or code generation. Those criteria rest on maintainer opinion.
- No study of any kind covers agents writing against TypeScript CLI frameworks.
- I did not find an OpenAI or Cloudflare engineering post with measurements on library design for agents; I did not search each vendor individually, so absence here is weak.
- The Krishnamurthi paper is the only direct ablation of type feedback for agents that I found, and it is self-described as preliminary.
- I did not open the full text of GitChameleon 2.0, the Twist paper, Kjellberg et al., or arXiv 2607.13080; their numbers above come from abstracts or search summaries.

## 2. Popular older library that models know well versus newer, stricter library that models know less well

### Takeaway
No study tests this trade-off directly. The nearest evidence says models default to established libraries, fail about half the time on version-specific APIs from memory, and that putting version-matched docs in always-on context closed the gap completely in one vendor eval (53% to 100%), while an on-demand skill did nothing unless the agent was told to use it.

### Cited Findings
- [vendor-measured] (read) Vercel: for APIs not in training data, baseline 53%, skill (default) 53%, skill with explicit instruction 79%, AGENTS.md docs index 100%. The index carries the instruction "Prefer retrieval-led reasoning over pre-training-led reasoning". — [Vercel blog, 27 Jan 2026](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)
- [measured] (snippet) Models favour established libraries over alternatives even when the alternative fits better. — [arXiv 2503.17181](https://arxiv.org/abs/2503.17181)
- [measured] (read, abstract only) Version-conditioned Python tasks: 48-51% baseline success for enterprise models. — [arXiv 2507.12367](https://arxiv.org/abs/2507.12367)
- [measured] (snippet) Deprecated-API usage persists and is reduced by prompt-level insertion of the replacement API. — [arXiv 2406.09834](https://arxiv.org/abs/2406.09834)
- [measured] (read, abstract only) Generic context files do not raise task success and cost over 20% more. — [arXiv 2602.11988](https://arxiv.org/abs/2602.11988)
- [docs] (snippet) incur (wevm) ships its own SKILL.md in the repo and generates skills and an MCP server for CLIs built with it; these are features, with no published measurement of agent success. — [incur docs](https://www.mintlify.com/wevm/incur/features/agent-discovery)

### Inferences
- A well-known library is itself exposed to staleness: commander has had many majors, and a model's memory of commander may be of an older major or of plain `commander` without `extra-typings`. The popular option's advantage is recall of the general shape, which is not the same as recall of the current, typed API.
- For a newer strict library, the evidence suggests the deciding factor is whether its docs are in context by default (project AGENTS.md/CLAUDE.md index or docs shipped in `node_modules`), plus a type checker that rejects hallucinated calls quickly. A hallucinated method on a strictly typed API fails `tsc`; a hallucinated option on a loosely typed one may not.
- For a template repository, the unfamiliar-library risk can be reduced by having working example commands in the repo, since agents imitate local code. I have no measurement for this.

### Gaps
- No measured comparison of the form "agent + popular loose library" versus "agent + newer strict library + docs", in any language.
- No with/without llms.txt experiment on code correctness. Vercel's is the only with/without-docs result, it is a single vendor post, and it omits sample size and model.
- No data on how well current models recall any of: Stricli, Optique, gunshi, cmd-ts, cleye, incur, Crust, Bunli, clerc.

## 3. What do independent 2025-2026 comparisons conclude about type inference quality?

### Takeaway
I found no independent comparison that examines type inference in depth. The two substantive sources are both written by maintainers of competing libraries (Optique's author; Bloomberg's Stricli docs). They agree that chained-builder libraries (commander, yargs, cac) yield a flat object of optionals that cannot express cross-option constraints. Generic "X vs Y in 2026" blog posts are shallow and sometimes contradict each other.

### Cited Findings

Maintainer-authored (not independent):
- [opinion] (read) Hong Minhee, who states Optique is "a TypeScript CLI parser I've been working on": commander's `.conflicts()` and yargs's `.implies()` enforce constraints at runtime only, while `.opts()` returns a flat object with every field optional: "The compiler has no idea which options belong together." — [hollo.social / hackers.pub, 16 Apr 2026](https://hollo.social/@hongminhee/019d96f5-85a9-7f64-8a3b-b8f5f80290c2); authorship statement in [search result for this post](https://hollo.social/@hongminhee/019b9192-68d9-7875-b3b9-39d7d4d7a139)
- [opinion] (read) Same author's illustration of the loose shape for mutually exclusive modes in commander/yargs style: `{ port?: number; host?: string; url?: string }`, needing runtime checks. This is the author's sketch, not captured compiler output. — [dev.to, 6 Jan 2026](https://dev.to/hongminhee/building-cli-apps-with-typescript-in-2026-5c9d)
- [docs/opinion] (read) Optique's claimed precise typing: `object({ name: option("-n","--name", string()), count: withDefault(option(...integer({min:1})), 1) })` infers `{ name: string; count: number }` ("`config.name` is `string`, not `string | undefined`"); `choice(["json","yaml","toml"])` infers the literal union; `or()` with `constant()` infers a discriminated union such as `{ mode: "server"; port: number; host: string } | { mode: "client"; url: URL }`. Zod and Valibot schemas can be used as value parsers. — [dev.to, 6 Jan 2026](https://dev.to/hongminhee/building-cli-apps-with-typescript-in-2026-5c9d)
- [docs/opinion] (read) Stricli docs on commander, cac, caporal, gluegun, sade, vorpal, yargs: "none of these provide accurate TypeScript types for parsed arguments and flags." The page does not mention `@commander-js/extra-typings`, which exists to address this for commander, so the claim is out of date or incomplete for commander. — [Stricli alternatives](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)
- [docs/opinion] (read) Stricli docs on yargs: "requires installing plugins and manual configuration to get TypeScript support"; "has a large number of dependencies". On oclif: static class properties "are the source of truth for the types", "only 17 dependencies". On Clipanion: class fields are the type source, "no dependencies", all commands must load at runtime; that section was edited after discussion with Clipanion's author. The page does not cover cmd-ts, citty, clerc, cleye, gunshi or Optique. — [Stricli alternatives](https://bloomberg.github.io/stricli/docs/getting-started/alternatives)

Project documentation on their own typing:
- [docs] (read) `@commander-js/extra-typings`: action-handler parameters and the return of `.opts()` are inferred, building up as options are chained. Limits: adding an option to a command held in a standalone variable does not update its type (must chain at declaration); subclassing `Command` loses the subclass type through inferring methods; types are noisy. — [extra-typings README v15.0.0](https://cdn.jsdelivr.net/npm/@commander-js/extra-typings@15.0.0/README.md)
- [docs, third-party skill file] (snippet) citty v0.2.0 changed inference so args without `required: true` or a `default` are `T | undefined` (previously `T`, which was unsound); enum args need an `options` array and `as const` for literal inference; a third-party overview calls the type machinery dense enough that debugging a type error in a large arg definition is "non-trivial". PR #132 "improve type safety and inference of args" was opened March 2024; I did not check its status. — [skilld citty skill](https://skills.sh/harlan-zw/skilld/unjs-citty); [unjs/citty PRs](https://github.com/unjs/citty/pulls)
- [docs] (snippet) incur: arguments, options, env vars and output are Zod schemas and types are inferred from them; requires TypeScript >= 5.0 and Node >= 18; it re-exports Zod. One index listed version 0.4.26 (pre-1.0). — [incur type inference docs](https://www.mintlify.com/wevm/incur/features/type-inference)
- [docs] (snippet) trpc-cli derives positionals and options from Zod (also arktype, valibot) input types on a tRPC router. — [mmkal/trpc-cli](https://github.com/mmkal/trpc-cli)
- [docs] (snippet) gunshi describes itself as type-safe and declarative, built on args-tokens, inspired by citty, with a v0.27 type-system revision. clerc uses type-flag and self-describes as strongly typed. Crust is Bun-native. — [gunshi on npm](https://npmjs.com/package/gunshi); [clerc](https://www.github.com/clercjs/clerc); [Crust](https://docsearch.algolia.com/mcp/docs/repo/chenxin-yan/crust)
- [docs] (snippet) cmd-ts builds CLIs by function composition instead of a builder; self-described as type-driven. — [cmd-ts](https://github.com/Schniz/cmd-ts)

Generic comparison posts (low value):
- [opinion] (snippet) One 2026 dev.to comparison says "if strict typing is your top priority, Yargs has a slight edge" over commander, which contradicts Stricli's and Optique's framing of both as loosely typed and suggests the post did not consider `extra-typings`. — [dev.to commander vs yargs 2026](https://dev.to/chengyixu/commanderjs-vs-yargs-which-cli-framework-should-you-use-in-2026-3ejm)
- [opinion] (snippet) pkgpulse guides describe citty as lightweight, TypeScript-first, zero-dependency and cleye as a TypeScript-first flag parser with no runtime dependencies, with no type-level analysis. — [pkgpulse citty guide](https://www.pkgpulse.com/guides/citty-vs-caporal-vs-vorpal-modern-cli-frameworks-nodejs-2026); [pkgpulse cleye guide](https://www.pkgpulse.com/guides/oclif-vs-gluegun-vs-cleye-cli-framework-nodejs-2026)

### Inferences
- On the evidence available, the candidates sort into three typing tiers, but this ordering is assembled from maintainers' own claims and has not been independently verified: (1) constraint-expressing inference including discriminated unions for exclusive flags (Optique claims this; none of the others were shown to); (2) per-option inference of required/optional/defaulted from a declarative definition or schema (Stricli, cmd-ts, citty >= 0.2, cleye, gunshi, incur, trpc-cli, commander with extra-typings when chained); (3) loose or bolt-on (plain commander, yargs without care, cac).
- For the target stack (Zod 4 already present, zero or few dependencies, no decorators), the "node:util parseArgs + Zod" option gets discriminated unions through `z.discriminatedUnion` with no framework types at all, at the cost of hand-written help and routing. No source evaluated this combination.
- Clipanion and oclif are class-based; Stricli's docs do not say they need decorators, and I found no source in this pass confirming decorator requirements for either. That needs checking against their current docs before it is used to exclude them.

### Gaps
- No independent, hands-on type-inference comparison across these frameworks exists in what I found. A report that needs one will have to produce it (a small type-level test per library would settle most questions).
- No concrete, sourced examples of `any`-typed options, string-keyed lookups or required casts for yargs, cac, cleye, cmd-ts, Clipanion, oclif, gunshi, clerc, Crust, Bunli, @effect/cli or Bombshell. I found nothing at all on Bunli, Bombshell or @effect/cli in this pass.
- No Hacker News or Reddit thread comparing these was surfaced; my searches for them returned only project pages. They may exist.

## 4. Problems under strict TypeScript settings, TypeScript 6/7 (tsgo), or slow type-checking

### Takeaway
I found no reported issue tying any of these CLI frameworks to `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, TypeScript 7, or slow type-checking. That is an absence of findings from a limited search, not evidence of absence. The known TypeScript 7 risks are in tooling that uses the compiler API, not in library typings.

### Cited Findings
- [docs] (snippet) TypeScript 7.0 GA was 8 Jul 2026. Microsoft reported 74 of roughly 20,000 compiler test cases behaving differently from 6.0 at the December 2025 progress update. — [TypeScript 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7.0/); [Dec 2025 progress post](https://devblogs.microsoft.com/typescript/?p=5013)
- [opinion] (snippet) Practitioner posts report TypeScript 7 lacked a stable programmatic API at release, affecting typescript-eslint, ts-jest and ts-morph; suggested workaround is keeping `typescript` 6.x for those tools and running `tsgo --noEmit` alongside. — [dev.to](https://dev.to/morellodev/typescript-7-is-here-the-compiler-got-rewritten-in-go-53cn); [dev.to](https://dev.to/dev_encyclopedia/why-your-typescript-7-upgrade-broke-eslint-ts-jest-and-ts-morph-385k)
- [measured, single report] (snippet) A typescript-go issue describes tsgo erroring on code that passes under tsc, including a `defineConfig` export error. I did not open it to see whether it is resolved or which library was involved. — [microsoft/typescript-go #921](https://github.com/microsoft/typescript-go/issues/921)
- [docs] (read) `@commander-js/extra-typings` states only "TypeScript 5.0 or higher" and warns of noisy generic types; it says nothing about TS 7 or strict flags. — [extra-typings README v15.0.0](https://cdn.jsdelivr.net/npm/@commander-js/extra-typings@15.0.0/README.md)
- [opinion] (snippet) A general argument that libraries should be authored with `exactOptionalPropertyTypes` on, because consumers with the flag on hit errors against libraries authored with it off. Not CLI-specific. — [dimitropoulos/librarys-should-use-exactOptionalPropertyTypes](https://github.com/dimitropoulos/librarys-should-use-exactOptionalPropertyTypes)
- [measured, old] (snippet) A 2023 note records a `@types/yargs` inference bug where `default` combined with `demandOption` produced the wrong type when `type` was present; closed April 2023. Older than the target window and about DefinitelyTyped typings. — [zenn.dev scrap](https://zenn.dev/tasshi/scraps/93e41203872082)

### Inferences
- `exactOptionalPropertyTypes` bites most where a library types absent options as `prop?: T` and user code passes or spreads `T | undefined`. Libraries that return flat objects of optionals (the commander/yargs shape described in section 3) are the likeliest to cause friction, as are config-object APIs such as citty's `defineCommand`. This is reasoning from the flag's semantics, with no issue reports to back it.
- Because ESLint with type information depended on the TS 6 API at TS 7 release, a template on TypeScript 7 may need two TypeScript installs or a linter that does not use the compiler API. That bears on the agent's check loop more than the CLI framework choice does.

### Gaps
- No per-framework evidence for or against strict-flag compatibility. Searching each repo's issue tracker for `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `tsgo` and "excessively deep" was not done and is the obvious next step; a compile test of each candidate under the target tsconfig would be more reliable than issue searches.
- No type-check performance measurements for any of these frameworks.
- The current (December 2026) state of the TS 7 programmatic API and typescript-eslint support was not checked.

## 5. What do practitioners report about which CLI frameworks agents use well or badly, or reach for by default?

### Takeaway
I found no credible practitioner report or measurement on this. The only adjacent data is the Python-ecosystem finding that models default to established libraries, and one unsourced blog remark that AI defaults to argparse in Python.

### Cited Findings
- [measured] (snippet) Models favour well-established libraries over alternatives (Python study, eight LLMs). — [arXiv 2503.17181](https://arxiv.org/abs/2503.17181)
- [opinion] (snippet) A blog guide asserts AI assistants default to argparse in Python because it is in the standard library and common in training data; it recommends commander or yargs for Node as human advice. Anecdotal. — [devforge blog](https://coding-dev-tools.github.io/devforge/blog/click-vs-typer-vs-argparse-python-cli.html)
- [opinion] (snippet) A dev.to post gives approximate weekly npm downloads of ~150M for commander versus ~80M for yargs. Unverified blog figures; I did not check npm. — [dev.to](https://dev.to/chengyixu/commanderjs-vs-yargs-which-cli-framework-should-you-use-in-2026-3ejm)
- [docs] (snippet) Third-party agent skills exist for specific frameworks (Stricli, citty), which indicates practitioners feel a need to supply docs for less-known libraries, and nothing more. — [skills.sh stricli](https://www.skills.sh/johnie/skills/stricli); [skilld citty](https://skills.sh/harlan-zw/skilld/unjs-citty)

### Inferences
- By analogy with the Python findings and download share, agents very likely reach for commander (then yargs) unprompted in Node. That is an inference; nothing I found measures it.
- If the template fixes the framework and contains working command examples, the agent's default preference matters little; the risk moves to hallucinated API details, which C1 and C3 address.

### Gaps
- No reports, measured or anecdotal, of agents hallucinating APIs for Stricli, Optique, gunshi, cmd-ts, cleye or the others.
- No reports of which frameworks Claude Code, Codex or Cursor scaffold by default for a TypeScript CLI.
- Hacker News and Reddit were not searched directly (the search tool returned no threads); a targeted HN Algolia search is a reasonable follow-up.

## 6. Best practices for a CLI that agents call, where that bears on framework choice

### Takeaway
Practitioner guidance is consistent (structured JSON output, stdout for data and stderr for everything else, stable documented exit codes, no blocking prompts, complete help) but almost entirely unmeasured. Measured CLI-versus-MCP comparisons conflict and converge for frontier models. The framework implication is that mainstream parsers leave most of this to application code, while incur builds it in.

### Cited Findings
- [opinion] (read) InfoQ, Sriram Madapusi Vasudevan, "Keep the Terminal Relevant: Patterns for AI Agent Driven CLIs" (8 Aug 2025): agents "can't answer prompts, press keys to navigate pagers or even interpret color"; provide `--no-prompt`/`--no-interactive`; precedence "explicit flags > env vars"; "Emit `0` for success, `1-2` for correctable user defined errors and `3-125` for application specific errors", documented and stable across minor versions; a global `--output json`; "treat CLI outputs just like APIs" with schemas validated in CI; dry-run and early validation; handle SIGTERM; idempotent operations because agents verify with follow-up commands. No measurements; the examples are incidents (AWS CLI v2 pager default breaking CI, `kubectl get --export` removal). — [InfoQ](https://www.infoq.com/articles/ai-agent-cli)
- [vendor guidance] (read) Anthropic (11 Sep 2025), on tools generally: let the agent choose "concise" or "detailed" responses (a concise Slack response used about one-third of the tokens); use sensible defaults for anything that "could use up lots of context"; make errors specific and actionable with examples of valid input. — [Anthropic Engineering](https://www.anthropic.com/engineering/writing-tools-for-agents)
- [opinion] (snippet) Community posts and skill files converge on: exit 2 for usage errors and distinct codes for auth and transient failures; one consistent JSON error shape with a `retryable` field; NDJSON for streams; `--yes`/`--non-interactive`; a machine-readable command schema; help with examples. — [dev.to agentic CLI design](https://dev.to/tumf/agentic-cli-design-7-principles-for-designing-cli-as-a-protocol-for-ai-agents-2c10); [dev.to](https://dev.to/uenyioha/writing-cli-tools-that-ai-agents-actually-want-to-use-39no); [ai-native-cli skill](https://raw.githubusercontent.com/sickn33/antigravity-awesome-skills/main/skills/ai-native-cli/SKILL.md)
- [opinion, project research page] (read) The CLI Agent Spec project's review of commander.js (undated, written around early 2026) rates it against 33 agent-compatibility challenges: none native; its summary says 13 partial and 20 missing, though the table rows count as 14 and 19. Specifics: "No structured output; no JSON mode" ("the single largest gap"); "Parse errors use exit 1" with no further exit-code taxonomy; "Help output goes to stdout by default"; `exitOverride()` gives a thrown `CommanderError` but "Commander does not catch exceptions thrown in action handlers"; `parse()` with async handlers risks "silent race conditions" so `parseAsync()` is required. Verdict: commander is "the foundation that agent-friendly Node.js CLIs must be carefully built on top of". The site reviews no other Node framework. — [cli-agent-spec commander research](https://cli-agent-spec.github.io/research/commander-js/)
- [docs] (snippet) incur builds agent-facing features into the framework: a `--llms` manifest, generated SKILL.md per command group via `skills add`, built-in MCP exposure via `mcp add` (Claude Code, Cursor, Windsurf, Amp, Cline), Zod-typed output, and "token-efficient output". The token-saving claims are the project's own and unmeasured in what I saw. — [incur introduction](https://www.mintlify.com/wevm/incur/introduction); [incur agent discovery](https://www.mintlify.com/wevm/incur/features/agent-discovery)
- [vendor-measured] (snippet) Scale Labs, "MCP vs. CLI: Does an AI Agent's Tool Interface Still Matter?" (Jul 2026): four interface conditions, at least four runs per task; task success converged across interfaces for frontier models, with remaining differences in trajectory length, latency and cost; a CLI advantage appeared mainly with a weaker model (data-heavy tasks roughly 8.5% to 17.7%). — [Scale Labs](https://labs.scale.com/blog/mcp-vs-cli)
- [measured, small and conflicting] (snippet) Other CLI-vs-MCP comparisons disagree: a Smithery study found MCP 91.7% versus CLI 87.5% success with similar median tokens; an AWS-focused benchmark (n=10 over 5 tasks) found a purpose-built CLI used 43-60% fewer input tokens at equal success. — [Nordic APIs](https://nordicapis.com/mcp-vs-cli-which-is-better-for-agentic-ai/); [dev.to AWS benchmark](https://dev.to/webramos/mcp-vs-cli-for-ai-agents-a-real-aws-benchmark-and-why-the-popular-narrative-asks-the-wrong-4h8)

### Inferences
- What an agent-callable CLI needs from its framework: (1) the parse step can be made to throw or return a result instead of calling `process.exit` and printing, so the app owns exit codes and the JSON error envelope; (2) help and errors can be routed to chosen streams; (3) command and option definitions are introspectable data, so a `--help --json` or schema dump can be generated from one source; (4) async handlers are awaited properly. Declarative, schema-first frameworks satisfy (3) by construction; builder-style ones need extra work. Only commander has a published per-item assessment, so for the others this must be checked directly.
- If commands are defined with Zod 4 schemas, `z.toJSONSchema()` can emit the machine-readable command schema these guides ask for. That favours Zod-native options (incur, trpc-cli, parseArgs + Zod, or any framework accepting Zod value parsers such as Optique) for this particular criterion. I did not find a source making this argument.
- incur is the only candidate designed around these practices, but it is pre-1.0, which trades directly against the API-stability criterion (C5).

### Gaps
- No controlled measurement shows that JSON output, exit-code taxonomies or help-text quality change agent task success; the guidance is consensus plus incident anecdotes.
- No per-framework assessment of agent-callable features exists for yargs, citty, cac, cleye, Clipanion, cmd-ts, oclif, Stricli, Optique, gunshi, @effect/cli, trpc-cli, Bombshell, clerc, Crust or Bunli.
- The Scale Labs and other CLI-vs-MCP numbers are from search summaries; I did not read the primaries.
