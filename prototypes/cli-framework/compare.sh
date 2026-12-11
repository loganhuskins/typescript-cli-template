#!/usr/bin/env bash
# PROTOTYPE: run the same invocations through both CLIs and print stdout, stderr and exit code.
# Usage: ./compare.sh            (from prototypes/cli-framework, after `pnpm install` in each folder)
cd "$(dirname "$0")"
err=$(mktemp)
cases=(
  "pack out.tar notes a.ts b.ts --all --level 3 --format json"
  "pack out.tar --all"
  "pack"
  "pack out.tar --all --only ts"
  "pack out.tar"
  "pack out.tar --all --level 99"
  "pack out.tar --all --format xml"
  "pack out.tar --all --bogus"
  "pack out.tar --only ts"
  "remote add origin"
  "remote"
  "pak out.tar"
  "--version"
  "--help"
  "pack --help"
)
for c in "${cases[@]}"; do
  echo "=================== proto $c"
  for impl in no-framework crust; do
    out=$(node "$impl/src/cli.ts" $c 2>"$err"); code=$?
    echo "--- $impl (exit $code)"
    [ -n "$out" ] && echo "$out" | sed 's/^/  stdout| /'
    [ -s "$err" ] && sed 's/^/  stderr| /' "$err"
  done
done
true
