# Advent of Code 2026

Solutions in TypeScript (`src/dayNN/`) and/or Go (`src/dayNN/go/`).
TypeScript runs on [Vite+](https://viteplus.dev) (`vp test` / `vp check` / `vpx`); Go uses the plain `go` toolchain.

## Setup

```sh
pnpm install
cp .env.example .env   # paste your adventofcode.com `session` cookie
```

## Daily loop

```sh
pnpm new                 # today's puzzle in TypeScript (or: pnpm new 7)
pnpm new 7 --go          # add a Go solution (--lang ts|go|both, default from AOC_LANG)
pnpm test:watch day07    # TS example tests in watch mode
go test ./src/day07/go   # Go example tests
pnpm solve 7             # every language that has a solution, on your real input
pnpm solve 7 --go -p 2   # just Go, just part 2
pnpm bench -t day07      # benchmark TS part1/part2 on your real input (pnpm bench: all days)
pnpm check               # TS format + lint + typecheck
pnpm check:go            # go vet + gofmt diff
pnpm test:go             # all Go tests
```

A day folder looks like:

```
src/
  day07/
    solution.ts        export part1 / part2
    solution.test.ts   example test (vitest)
    go/
      solution.go      package main: part1 / part2, main() calls runner.Run
      solution_test.go example test (go test)
  solutions.bench.ts   benchmarks every day's TS part1/part2 (input read once, not timed)
  utils/
    index.ts           your TS helpers
    go/utils.go        your Go helpers: import utils "aoc2026/src/utils/go"
scripts/
  aoc.ts               the new/solve CLI
  runner/runner.go     Go glue: runs a day on its input, test helpers
```

`pnpm new <day>`:

- downloads `inputs/dayNN.txt` once (inputs are gitignored, as AoC asks)
- creates the solution and a test with the first example from the puzzle and a guessed answer
- never overwrites existing files. Run it again after part 1 to see part 2's guessed example answer.

Go solutions return `any`; `runner.Expect` compares by printed value, so `int`, `int64` and `string` all work.
