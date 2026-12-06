import { describe, expect, test } from 'vite-plus/test';
import { part1, part2 } from './solution.ts';

describe('day 03', () => {
  test('part 1 example', () => {
    expect(part1('#...#\n.....\n.....\n.....\n#...#')).toBe(1);
    expect(part1('.#..#\n.....\n.....\n.#..#\n.....')).toBe(1);
    expect(part1('.....\n.....\n.##..\n.##..\n.....')).toBe(1);
    expect(part1('#.###\n.##.#\n##.##\n.#.#.\n.##.#')).toBe(1);
    
    expect(part1('#..#\n.##.\n.##.\n#..#')).toBe(2);
    expect(part1('#...#\n.....\n..#.#\n.....\n#.#.#')).toBe(2);
    expect(part1('#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#')).toBe(2);
    expect(part1('.##..\n.##.#\n.....\n#.##.\n..##.')).toBe(2);

    expect(part1('#.#.#\n.....\n#.#.#\n.....\n#.#.#')).toBe(5);
    
    expect(part1('#####\n#####\n#####\n#####\n#####')).toBe(30);
  });

  // Unskip once part 2 unlocks (`pnpm new 3` again prints the guessed answer).
  test('part 2 example', () => {
    expect(part2('#...#\n.....\n.....\n.....\n#...#')).toBe(1);
    expect(part2('.#...\n....#\n.....\n#....\n...#.')).toBe(1);
    expect(part2('..#..\n.....\n#...#\n.....\n..#..')).toBe(1);
    expect(part2('....#..\n.......\n#......\n.......\n......#\n.......\n..#....')).toBe(1);

    expect(part2('#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#')).toBe(6);
    expect(part2('..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..')).toBe(6);

    expect(part2('#.###\n.##.#\n##.##\n.#.#.\n.##.#')).toBe(5);

    expect(part2('#######\n#######\n#######\n#######\n#######\n#######\n#######')).toBe(196);
  });
});
