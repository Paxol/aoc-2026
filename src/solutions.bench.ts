/**
 * Benchmarks every TypeScript solution on its real input.
 *
 *   pnpm bench                     all days
 *   pnpm bench -t day04            one day
 *   pnpm bench -t "day04 part 2"   one part
 *
 * The input is read and trimmed once, when this file loads (exactly like
 * `pnpm solve`), so only the `part1(input)` / `part2(input)` calls are timed.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'vite-plus/test';

type Part = (input: string) => unknown;

const SRC = fileURLToPath(new URL('.', import.meta.url));
const INPUTS = path.join(SRC, '..', 'inputs');

const days = readdirSync(SRC)
  .filter((name) => /^day\d{2}$/.test(name))
  .filter((day) => existsSync(path.join(SRC, day, 'solution.ts')))
  .sort();

for (const day of days) {
  const inputFile = path.join(INPUTS, `${day}.txt`);
  if (!existsSync(inputFile)) {
    describe.skip(`${day} (no input, run: pnpm solve ${Number(day.slice(3))})`, () => {});
    continue;
  }
  const input = readFileSync(inputFile, 'utf8').trimEnd();
  const mod = (await import(`./${day}/solution.ts`)) as Partial<Record<'part1' | 'part2', Part>>;

  describe(day, () => {
    for (const part of ['part1', 'part2'] as const) {
      // Copy out of the module namespace so the timed loop doesn't hit export getters.
      const fn = mod[part];
      if (typeof fn !== 'function') continue;
      test(`part ${part.at(-1)}`, async ({ bench }) => {
        await bench(`${day} ${part}`, () => fn(input)).run();
      });
    }
  });
}
