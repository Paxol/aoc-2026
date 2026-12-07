export function part1(input: string): number | string | bigint {
  const lines = input.split('\n');

  let instructionsRequired = 0;

  for (const barcode of lines) {
    instructionsRequired += processBarcode(barcode);
  }

  return instructionsRequired;
}

export function part2(input: string): number | string | bigint {
  const barcode = input.replaceAll('\n', '');
  const answare = processBarcode(barcode);

  return answare;
}

function processBarcode(barcode: string) {
  const uniqueInstructions = countInstructions(barcode);

  if (uniqueInstructions <= 1) {
    return 1;
  }

  for (let i = uniqueInstructions; i <= barcode.length; i++) {
    if (isValid(barcode, i)) {
      return i;
    }
  }

  throw new Error('This should be unreachable');
}

function countInstructions(barcode: string) {
  let instructions: Set<string> = new Set();

  for (const char of barcode) {
    if (char === '?') continue;

    instructions.add(char);
  }

  return instructions.size;
}

function isValid(barcode: string, k: number) {
  const accumulator = Array.from({ length: k });

  for (let i = 0; i < barcode.length; i++) {
    const char = barcode[i];

    if (char === '?') continue;

    const slot = i % k;
    const slotChar = accumulator[slot];

    if (slotChar === char) continue;

    if (slotChar === undefined) accumulator[slot] = char;
    else return false;
  }

  return true;
}
