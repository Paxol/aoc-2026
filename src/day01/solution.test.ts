import { describe, expect, test } from 'vite-plus/test';
import { part1, part2 } from './solution.ts';

// Auto-extracted from the puzzle page. Double-check it, and the expected
// answer: it's a guess (the last highlighted value in the part's text).
// The wrapping newlines are stripped (like the real input); indentation is kept.
const input = `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`
  .replace(/^\n/, '')
  .trimEnd();

describe('day 01', () => {
  test('part 1 example', () => {
    expect(part1(input)).toBe(186276);
  });

  // Unskip once part 2 unlocks (`pnpm new 1` again prints the guessed answer).
  test.skip('part 2 example', () => {
    expect(part2(input)).toBe(0);
  });
});
