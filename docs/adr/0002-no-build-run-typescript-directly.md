# No build: Node runs the TypeScript entry directly

A CLI App has no build step. Its entry point is a TypeScript file with a `#!/usr/bin/env node` line and the executable bit, and Node strips the types when it runs. The one supported install is a symlink from `~/.local/bin` to that entry in a clone, created and removed by a script in the App. Tried on 2026-12-11 with the ADR 0001 prototype: the linked command ran from another directory with the right output and exit codes, and started in 132 ms, the same as running it in place. A build or bundle would start faster but adds a tool, a step in `check:full`, and output that can go stale behind the source.

This holds only under these conditions:

- The clone stays where it is with its dependencies installed. The command is the clone.
- The `node` found on `PATH` where the command is run strips types. That is the machine's default Node, not the version pinned in the clone.
- The code keeps to erasable syntax and writes file extensions in imports. The shared TypeScript base enforces neither (it targets a bundler), so the root `tsconfig.json` turns on `erasableSyntaxOnly` and `verbatimModuleSyntax` and sets `module` and `moduleResolution` to `nodenext`.
- The App is not installed from a registry. Node refuses to strip types under `node_modules`, so publishing to npm would need a build. Publishing is out of scope.

`pnpm link --global` was the first idea, but pnpm 12 has no such option. `pnpm add --global` exists and was not tried; a symlink needs no package manager state.
