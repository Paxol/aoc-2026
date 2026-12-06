import { describe, expect, test } from 'vite-plus/test';
import { part1, part2 } from './solution.ts';

describe('day 02', () => {
  test('part 1 example', () => {
    expect(part1('obbvb')).toBe(16);
    expect(part1('roygbv')).toBe(11);
    expect(part1('vbgyor')).toBe(30);
    expect(part1('vvvvvv')).toBe(35);
  });

  // Unskip once part 2 unlocks (`pnpm new 2` again prints the guessed answer).
  test('part 2 example', () => {
    expect(part2('rybryb')).toBe(32);
    expect(part2('vrvbvg')).toBe(33);
    expect(part2('groovyyoyo')).toBe(55);
    expect(part2('roygbvroygbvroygbv')).toBe(103);
  });
});
