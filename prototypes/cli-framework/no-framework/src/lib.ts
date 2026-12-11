// PROTOTYPE: throwaway code for the ADR 0001 framework comparison. Not production.
// Everything a framework would otherwise supply: command definition, routing, help, usage errors.
import { parseArgs } from "node:util";
import { z } from "zod";

export interface Io {
  stdout(line: string): void;
  stderr(line: string): void;
}

/** An expected failure is a result, not a throw. */
export type Result = { ok: true } | { ok: false; message: string };

interface FlagDef {
  type: "string" | "boolean";
  short?: string;
  multiple?: boolean;
  description: string;
}
type Flags = Record<string, FlagDef>;

interface CommandNode {
  kind: "command";
  name: string;
  description: string;
  usage: string;
  flags: Flags;
  execute(argv: string[], io: Io): Promise<number>;
}
interface GroupNode {
  kind: "group";
  name: string;
  description: string;
  children: Node[];
}
type Node = CommandNode | GroupNode;

function isParseArgsError(error: unknown): error is Error {
  return (
    error instanceof Error &&
    "code" in error &&
    typeof error.code === "string" &&
    error.code.startsWith("ERR_PARSE_ARGS")
  );
}

/** `input` receives `{ positionals, ...flags }` and is the single source of the handler's type. */
export function command<S extends z.ZodType>(def: {
  name: string;
  description: string;
  usage: string;
  flags: Flags;
  input: S;
  run(input: z.output<S>, io: Io): Result | Promise<Result>;
}): CommandNode {
  return {
    kind: "command",
    name: def.name,
    description: def.description,
    usage: def.usage,
    flags: def.flags,
    async execute(argv, io) {
      let raw: unknown;
      try {
        const { values, positionals } = parseArgs({
          args: argv,
          options: def.flags,
          allowPositionals: true,
          strict: true,
        });
        raw = { ...values, positionals };
      } catch (error) {
        if (!isParseArgsError(error)) throw error;
        io.stderr(`Error: ${error.message}`);
        return 2;
      }
      const parsed = def.input.safeParse(raw);
      if (!parsed.success) {
        io.stderr(`Error: Invalid input:\n${z.prettifyError(parsed.error)}`);
        return 2;
      }
      const result = await def.run(parsed.data, io);
      if (result.ok) return 0;
      io.stderr(result.message);
      return 1;
    },
  };
}

export function group(name: string, description: string, children: Node[]): GroupNode {
  return { kind: "group", name, description, children };
}

function renderHelp(path: string[], node: Node): string {
  const lines = [`${path.join(" ")} - ${node.description}`, "", "Usage:"];
  if (node.kind === "group") {
    lines.push(`  ${path.join(" ")} <command> [options]`, "", "Commands:");
    for (const child of node.children) lines.push(`  ${child.name.padEnd(18)} ${child.description}`);
  } else {
    lines.push(`  ${path.join(" ")} ${node.usage} [options]`, "", "Options:");
    for (const [name, flag] of Object.entries(node.flags)) {
      const short = flag.short === undefined ? "    " : `-${flag.short}, `;
      const value = flag.type === "string" ? ` <${flag.type}>` : "";
      lines.push(`  ${short}${`--${name}${value}`.padEnd(22)} ${flag.description}`);
    }
  }
  lines.push("", "Global options:", "  -h, --help                 Show help");
  return lines.join("\n");
}

export async function execute(
  root: GroupNode,
  version: string,
  argv: string[],
  io: Io,
): Promise<number> {
  let node: Node = root;
  const path = [root.name];
  const rest = [...argv];
  while (node.kind === "group") {
    const next = rest[0];
    const child: Node | undefined = node.children.find((candidate) => candidate.name === next);
    if (child === undefined) break;
    node = child;
    path.push(child.name);
    rest.shift();
  }
  const beforeDoubleDash = rest.includes("--") ? rest.slice(0, rest.indexOf("--")) : rest;
  if (beforeDoubleDash.includes("--help") || beforeDoubleDash.includes("-h")) {
    io.stdout(renderHelp(path, node));
    return 0;
  }
  if (node === root && (rest[0] === "--version" || rest[0] === "-v")) {
    io.stdout(version);
    return 0;
  }
  if (node.kind === "group") {
    const unknown = rest[0];
    io.stderr(
      unknown === undefined
        ? `Error: Missing command. Run "${path.join(" ")} --help".`
        : `Error: Unknown command "${unknown}". Run "${path.join(" ")} --help".`,
    );
    return 2;
  }
  return node.execute(rest, io);
}
