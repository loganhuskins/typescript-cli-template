// PROTOTYPE: throwaway code for the ADR 0001 framework comparison. Not production.
import { z } from "zod";
import { command, execute, group } from "./lib.ts";

const pack = command({
  name: "pack",
  description: "Pack files into an archive",
  usage: "<output> [label] [files...] (--all | --only <string>)",
  flags: {
    level: { type: "string", short: "l", description: "Compression level, 0 to 9 [default: 6]" },
    format: { type: "string", description: 'Output format: text, json [default: "text"]' },
    all: { type: "boolean", description: "Pack every file" },
    only: { type: "string", description: "Pack files of one kind" },
  },
  input: z
    .object({
      positionals: z.tuple([z.string(), z.string().optional()], z.string()),
      level: z.coerce.number().int().min(0).max(9).default(6),
      format: z.enum(["text", "json"]).default("text"),
      all: z.boolean().optional(),
      only: z.string().optional(),
    })
    .transform(({ positionals: [output, label, ...files], all, only, ...flags }, context) => {
      // Mutually exclusive modes become a discriminated union by hand.
      if ((all === true) === (only !== undefined)) {
        context.addIssue({ code: "custom", message: "Pass exactly one of --all or --only." });
        return z.NEVER;
      }
      const scope =
        only === undefined ? ({ flag: "all" } as const) : ({ flag: "only", value: only } as const);
      return { args: { output, label, files }, flags: { ...flags, scope } };
    }),
  run({ args, flags }, io) {
    if (args.files.length === 0 && flags.scope.flag === "only") {
      return { ok: false, message: `No files of kind "${flags.scope.value}" to pack.` };
    }
    const state = { args, flags };
    io.stdout(flags.format === "json" ? JSON.stringify(state) : `packed ${JSON.stringify(state)}`);
    return { ok: true };
  },
});

const remoteAdd = command({
  name: "add",
  description: "Add a remote",
  usage: "<name>",
  flags: {},
  input: z.object({ positionals: z.tuple([z.string()]) }),
  run({ positionals: [name] }, io) {
    io.stdout(`added remote ${name}`);
    return { ok: true };
  },
});

const remoteRemove = command({
  name: "remove",
  description: "Remove a remote",
  usage: "<name> [aliases...]",
  flags: {
    force: { type: "boolean", short: "f", description: "Remove even if protected" },
    retries: { type: "string", description: "Retry count, 0 to 5 [default: 2]" },
    timeout: { type: "string", description: "Timeout in seconds" },
    local: { type: "boolean", description: "Remove from local config" },
    global: { type: "boolean", description: "Remove from global config" },
    reason: { type: "string", multiple: true, description: "Reason for removal (repeatable)" },
  },
  input: z
    .object({
      positionals: z.tuple([z.string()], z.string()),
      force: z.boolean().optional(),
      retries: z.coerce.number().int().min(0).max(5).default(2),
      timeout: z.coerce.number().optional(),
      local: z.boolean().optional(),
      global: z.boolean().optional(),
      reason: z.array(z.string()).default([]),
    })
    .transform(
      ({ positionals: [name, ...aliases], force, retries, timeout, local, global, reason }, context) => {
        if (local === true && global === true) {
          context.addIssue({ code: "custom", message: "Pass at most one of --local or --global." });
          return z.NEVER;
        }
        const where = local === true ? "local" : global === true ? "global" : "default";
        return {
          name,
          aliases,
          force: force === true,
          retries,
          timeout: timeout ?? null,
          where,
          reasons: reason,
        };
      },
    ),
  run(state, io) {
    if (state.name === "origin" && !state.force) {
      return { ok: false, message: 'Refusing to remove "origin" without --force.' };
    }
    io.stdout(JSON.stringify(state));
    return { ok: true };
  },
});

const root = group("proto", "Framework comparison prototype", [
  pack,
  group("remote", "Manage remotes", [remoteAdd, remoteRemove]),
]);

process.exitCode = await execute(root, "0.0.0", process.argv.slice(2), {
  stdout: (line) => console.log(line),
  stderr: (line) => console.error(line),
});
