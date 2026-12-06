export function part1(input: string): number | string | bigint {
  const lines = input.split('\n');

  const targets = lines.flatMap((x) => x.split(''));
  const pattern = 'roygbv';
  let distance = 0;

  for (const t of targets) {
    let offset = 1;
    let current = pattern[(distance + offset) % pattern.length];

    while (t != current) {
      offset++;
      current = pattern[(distance + offset) % pattern.length];
    }

    distance += offset;
  }

  return distance;
}

type Part2State = {
    pattern: string;
    oldInstructions: string[];
    // newInstructions: string[]; // Debug purpose only
    distance: number;
    positon: number;
};

export function part2(input: string): number | string | bigint {
  const state: Part2State = {
    pattern: 'roygbv',
    oldInstructions: input.split(''),
    // newInstructions: [],
    distance: 0,
    positon: 0,
  };

  while (true) {
    // Phase 1 - find same instruction
    consumeSameInstruction(state);

    if (state.oldInstructions.length == 0) return state.distance;

    // Phase 2 - change instruction
    consumeNextInstruction(state);
  }
}

function consumeSameInstruction(state: Part2State) {
  let index = state.oldInstructions.indexOf(state.pattern[state.positon]);
  while (index != -1) {
    // state.newInstructions.push(state.oldInstructions[index]);
    state.oldInstructions.splice(index, 1);
    state.distance += state.pattern.length;

    index = state.oldInstructions.indexOf(state.pattern[state.positon]);
  }
}

function consumeNextInstruction(state: Part2State) {
  let decrements = 1;
  let newPosCandidate = (state.positon + state.pattern.length - decrements) % state.pattern.length;
  let index = state.oldInstructions.indexOf(state.pattern[newPosCandidate]);

  while (index == -1) {
    decrements++;
    newPosCandidate = (state.positon + state.pattern.length - decrements) % state.pattern.length;

    index = state.oldInstructions.indexOf(state.pattern[newPosCandidate]);
  }

  state.positon = newPosCandidate;

  // consume first instance of the new instruction
  // state.newInstructions.push(state.oldInstructions[index]);
  state.oldInstructions.splice(index, 1);
  state.distance += state.pattern.length - decrements;
}
