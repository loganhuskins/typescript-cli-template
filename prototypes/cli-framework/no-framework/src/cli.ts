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

const root = group("proto", "Framework comparison prototype", [
  pack,
  group("remote", "Manage remotes", [remoteAdd]),
]);

process.exitCode = await execute(root, "0.0.0", process.argv.slice(2), {
  stdout: (line) => console.log(line),
  stderr: (line) => console.error(line),
});
