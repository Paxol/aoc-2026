const tree = '#';

export function part1(input: string): number | string | bigint {
  const lines = input.split('\n');

  let squares = 0;

  for (let y = 0; y < lines.length; y++) {    
    for (let x = 0; x < lines[y].length; x++) {
      const cell = lines[y][x];
      
      if (cell !== tree)
        continue;

      for (let i = x + 1; i < lines[y].length; i++) {
        const tr = lines[y][i];
        
        if (tr !== tree)
          continue;

        const delta = i - x;
        const y2 = y + delta;
        
        if (y2 >= lines.length)
          break;

        if (lines[y2][x] === tree && lines[y2][i] === tree)
          squares++;
      }
    }
  }

  return squares;
}

export function part2(input: string): number | string | bigint {
  const lines = input.split('\n');

  let squares = 0;

  for (let y = 0; y < lines.length; y++) {    
    for (let x = 0; x < lines[y].length; x++) {
      const c1 = lines[y][x];
      
      if (c1 !== tree)
        continue;

      for (let j = y; j < lines.length; j++) {
        for (let i = x + 1; i < lines[y].length; i++) {
          const c2 = lines[j][i];
          
          if (c2 !== tree)
            continue;

          const dy = j - y;
          const dx = i - x;

          const c3y = j + dx;
          const c3x = i - dy;

          if (c3x < 0 || c3x >= lines[0].length || c3y < 0 || c3y >= lines.length)
            continue;

          const c3 = lines[c3y][c3x];

          if (c3 !== tree)
            continue;

          const c4y = y + dx;
          const c4x = x - dy;

          if (c4x < 0 || c4x >= lines[0].length || c4y < 0 || c4y >= lines.length)
            continue;

          const c4 = lines[c4y][c4x];

          if (c4 === tree) {
            squares++;
          }
        }
      }
    }
  }

  return squares
}
