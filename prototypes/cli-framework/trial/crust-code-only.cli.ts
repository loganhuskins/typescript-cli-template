// PROTOTYPE: throwaway code for the ADR 0001 framework comparison. Not production.
import { Crust } from "@crustjs/core";
import { didYouMean, help, version } from "@crustjs/extensions";
import { z } from "zod";

const Level = z.coerce.number().int().min(0).max(9).default(6);

const Retries = z.coerce.number().int().min(0).max(5).default(2);

const app =new Crust("proto", { description: "Framework comparison prototype", version: "0.0.0" })
  .extend(version(), help(), didYouMean())
  .command("pack", { description: "Pack files into an archive" }, (command) =>
    command
      .args(
        { name: "output", type: "string", required: true, description: "Archive to write" },
        { name: "label", type: "string", description: "Label stored in the archive" },
        { name: "files", type: "string", variadic: true, description: "Files to pack" },
      )
      .flags({
        level: { type: "string", schema: Level, short: "l", description: "Compression level, 0 to 9" },
        format: {
          type: "string",
          choices: ["text", "json"],
          default: "text",
          description: "Output format",
        },
        scope: {
          type: "exclusive",
          required: true,
          flags: {
            all: { type: "boolean", description: "Pack every file" },
            only: { type: "string", description: "Pack files of one kind" },
          },
        },
      })
      .action(({ args, flags, stdout, stderr, exitCode }) => {
        if (args.files.length === 0 && flags.scope.flag === "only") {
          stderr(`No files of kind "${flags.scope.value}" to pack.`);
          exitCode(1);
          return;
        }
        const state = { args, flags };
        stdout(flags.format === "json" ? JSON.stringify(state) : `packed ${JSON.stringify(state)}`);
      }),
  )
  .command("remote", { description: "Manage remotes" }, (remote) =>
    remote.command("add", { description: "Add a remote" }, (add) =>
      add
        .args({ name: "name", type: "string", required: true, description: "Remote name" })
        .action(({ args, stdout }) => stdout(`added remote ${args.name}`)),
    )
      .command("remove", { description: "Remove a remote" }, (rm) =>
        rm
          .args(
            { name: "name", type: "string", required: true, description: "Remote name" },
            { name: "aliases", type: "string", variadic: true, description: "Further remote aliases" },
          )
          .flags({
            force: { type: "boolean", short: "f", description: "Remove without safety checks" },
            retries: { type: "string", schema: Retries, description: "Retry count, 0 to 5" },
            timeout: { type: "number", description: "Timeout in seconds" },
            where: {
              type: "exclusive",
              flags: {
                local: { type: "boolean", description: "Remove from the local config" },
                global: { type: "boolean", description: "Remove from the global config" },
              },
            },
            reason: { type: "string", multiple: true, description: "Reason for removal" },
          })
          .action(({ args, flags, stdout, stderr, exitCode }) => {
            const force = flags.force === true;
            if (args.name === "origin" && !force) {
              stderr('Refusing to remove "origin" without --force.');
              exitCode(1);
              return;
            }
            stdout(
              JSON.stringify({
                name: args.name,
                aliases: args.aliases,
                force,
                retries: flags.retries,
                timeout: flags.timeout ?? null,
                where: flags.where?.flag ?? "default",
                reasons: flags.reason ?? [],
              }),
            );
          }),
      ),
  );

await app.execute();
