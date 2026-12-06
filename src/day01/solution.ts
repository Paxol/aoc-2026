export function part1(input: string): number | string | bigint {
  const lines = input.split('\n');

  const result = getAnsware(lines, true);

  return result;
}

export function part2(input: string): number | string | bigint {
  const lines = input.split('\n');

  const result = getAnsware(lines, false);

  return result;
}

function getAnsware(lines: string[], mostCommon: boolean = false) {
  const accumulator: Record<string, number> = {};

  for (const id of lines) {
    accumulator[id] = (accumulator[id] ?? 0) + 1;
  }

  const sortedEntries = mostCommon
    ? Object.entries(accumulator).sort((a, b) => b[1] - a[1])
    : Object.entries(accumulator).sort((a, b) => a[1] - b[1]);

  const result = sortedEntries
    .splice(0, 3)
    .map((x) => Number.parseInt(x[0]))
    .reduce((acc, x) => acc * x, 1);

  return result;
}
