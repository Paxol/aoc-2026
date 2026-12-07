import { describe, expect, test } from 'vite-plus/test';
import { part1, part2 } from './solution.ts';

// Auto-extracted from the puzzle page. Double-check it, and the expected
// answer: it's a guess (the last highlighted value in the part's text).
// The wrapping newlines are stripped (like the real input); indentation is kept.
const input = `
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
`
  .replace(/^\n/, '')
  .trimEnd();

const input2 = `
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;

describe('day 04', () => {
  test('part 1 example', () => {
    expect(part1(input)).toBe(16);
  });

  // Unskip once part 2 unlocks (`pnpm new 4` again prints the guessed answer).
  test('part 2 example', () => {
    expect(part2(input2)).toBe(16);
  });
});
