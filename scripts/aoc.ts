/**
 * Advent of Code helper.
 *
 *   pnpm new [day] [--lang ts|go|both]    scaffold src/dayNN (TS) / src/dayNN/go (Go), download input
 *   pnpm solve [day] [--part N] [--lang]  run the solution(s) against your real input
 *
 * `day` defaults to today's puzzle during December. `new` defaults to AOC_LANG
 * (or ts); `solve` runs every language that has a solution unless --lang is given.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
if (existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'));
const YEAR = Number(process.env.AOC_YEAR ?? 2026);
const BASE_URL = `https://adventofcode.com/${YEAR}/day`;
const USER_AGENT = process.env.AOC_USER_AGENT || 'aoc-2026-personal-setup (node fetch)';

const LANGS = ['ts', 'go'] as const;
type Lang = (typeof LANGS)[number];
const SOLUTION_FILE: Record<Lang, string> = { ts: 'solution.ts', go: 'solution.go' };
const TEST_FILE: Record<Lang, string> = { ts: 'solution.test.ts', go: 'solution_test.go' };

const pad = (day: number) => String(day).padStart(2, '0');
const dayDir = (day: number) => path.join(ROOT, 'src', `day${pad(day)}`);
/** TypeScript lives in src/dayNN/, Go in src/dayNN/go/. */
const langDir = (day: number, lang: Lang) =>
  lang === 'go' ? path.join(dayDir(day), 'go') : dayDir(day);
const inputPath = (day: number) => path.join(ROOT, 'inputs', `day${pad(day)}.txt`);

// Puzzles unlock at midnight US Eastern (UTC-5).
const unlockTime = (day: number) => new Date(Date.UTC(YEAR, 11, day, 5));

function defaultDay(): number {
  const eastern = new Date(Date.now() - 5 * 3600 * 1000);
  if (eastern.getUTCFullYear() === YEAR && eastern.getUTCMonth() === 11) {
    return Math.min(eastern.getUTCDate(), 25);
  }
  throw new Error(`No day given and it isn't December ${YEAR}. Usage: pnpm new <day>`);
}

function parseLangs(value: string | undefined): Lang[] {
  if (value === 'both') return [...LANGS];
  if (value === 'ts' || value === 'go') return [value];
  throw new Error(`--lang must be ts, go or both, got "${value}"`);
}

function parseArgs(argv: string[]) {
  const [command, ...rest] = argv;
  let day: number | undefined;
  let part: 1 | 2 | undefined;
  let langs: Lang[] | undefined;
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--part' || arg === '-p') {
      const value = Number(rest[++i]);
      if (value !== 1 && value !== 2) throw new Error('--part must be 1 or 2');
      part = value;
    } else if (arg === '--lang' || arg === '-l') {
      langs = parseLangs(rest[++i]);
    } else if (arg === '--go' || arg === '--ts' || arg === '--both') {
      langs = parseLangs(arg.slice(2));
    } else if (/^\d+$/.test(arg)) {
      day = Number(arg);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  day ??= defaultDay();
  if (day < 1 || day > 25) throw new Error(`Day must be between 1 and 25, got ${day}`);
  return { command, day, part, langs };
}

async function aocFetch(url: string, { requireSession }: { requireSession: boolean }) {
  const session = process.env.AOC_SESSION;
  if (!session && requireSession) {
    throw new Error(
      'AOC_SESSION is not set. Copy .env.example to .env and paste your session cookie.',
    );
  }
  const headers: Record<string, string> = { 'user-agent': USER_AGENT };
  if (session) headers.cookie = `session=${session}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const hint =
      res.status === 400 || res.status === 500
        ? ' (session cookie missing or expired?)'
        : res.status === 404
          ? ' (puzzle not unlocked yet?)'
          : '';
    throw new Error(`GET ${url} → ${res.status} ${res.statusText}${hint}`);
  }
  return res.text();
}

/** Download the input once; AoC asks tools not to re-fetch it. */
async function ensureInput(day: number) {
  const file = inputPath(day);
  if (existsSync(file)) return;
  const input = await aocFetch(`${BASE_URL}/${day}/input`, { requireSession: true });
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, input);
  console.log(`✔ input saved to ${path.relative(ROOT, file)}`);
}

const decodeHtml = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&amp;/g, '&');

interface PuzzlePart {
  example?: string;
  /** Best guess: the last highlighted `<code><em>` value in the part's text. */
  answer?: string;
}

/** Heuristically pull the first example block and its answer from each part. */
function parsePuzzle(html: string): PuzzlePart[] {
  const articles = [...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)];
  return articles.map(([, body]) => {
    const example = body.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/)?.[1];
    const answers = [
      ...body.matchAll(/<code><em>([\s\S]*?)<\/em><\/code>|<em><code>([\s\S]*?)<\/code><\/em>/g),
    ];
    const last = answers.at(-1);
    return {
      example: example === undefined ? undefined : decodeHtml(example).trimEnd(),
      answer: last ? decodeHtml(last[1] ?? last[2]).trim() : undefined,
    };
  });
}

const EXAMPLE_PLACEHOLDER = 'TODO: paste the example input here';

// ---------------------------------------------------------------- TypeScript

const tsString = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

const tsAnswer = (answer: string | undefined) => {
  if (answer === undefined) return '0 /* TODO: expected answer */';
  if (/^-?\d+$/.test(answer)) {
    return Number.isSafeInteger(Number(answer)) ? answer : `${answer}n`;
  }
  return JSON.stringify(answer);
};

const tsSolution = () => `export function part1(input: string): number | string | bigint {
  const lines = input.split('\\n');
  return lines.length; // TODO
}

export function part2(input: string): number | string | bigint {
  const lines = input.split('\\n');
  return lines.length; // TODO
}
`;

const tsTest = (
  day: number,
  part1?: PuzzlePart,
) => `import { describe, expect, test } from 'vite-plus/test';
import { part1, part2 } from './solution.ts';

// Auto-extracted from the puzzle page. Double-check it, and the expected
// answer: it's a guess (the last highlighted value in the part's text).
// The wrapping newlines are stripped (like the real input); indentation is kept.
const input = \`
${tsString(part1?.example ?? EXAMPLE_PLACEHOLDER)}
\`
  .replace(/^\\n/, '')
  .trimEnd();

describe('day ${pad(day)}', () => {
  test('part 1 example', () => {
    expect(part1(input)).toBe(${tsAnswer(part1?.answer)});
  });

  // Unskip once part 2 unlocks (\`pnpm new ${day}\` again prints the guessed answer).
  test.skip('part 2 example', () => {
    expect(part2(input)).toBe(0);
  });
});
`;

// ---------------------------------------------------------------------- Go

/** Raw string when possible; JSON escapes are valid Go string escapes otherwise. */
const goString = (text: string) =>
  text.includes('`') ? JSON.stringify(`\n${text}\n`) : `\`\n${text}\n\``;

const goAnswer = (answer: string | undefined) => {
  if (answer === undefined) return '0 /* TODO: expected answer */';
  return /^-?\d{1,18}$/.test(answer) ? answer : JSON.stringify(answer);
};

const goSolution = () => `package main

import (
	"strings"

	"aoc2026/scripts/runner"
)

func main() { runner.Run(part1, part2) }

func part1(input string) any {
	lines := strings.Split(input, "\\n")
	return len(lines) // TODO
}

func part2(input string) any {
	lines := strings.Split(input, "\\n")
	return len(lines) // TODO
}
`;

const goTest = (day: number, part1?: PuzzlePart) => `package main

import (
	"testing"

	"aoc2026/scripts/runner"
)

// Auto-extracted from the puzzle page. Double-check it, and the expected
// answer: it's a guess (the last highlighted value in the part's text).
var input = runner.Example(${goString(part1?.example ?? EXAMPLE_PLACEHOLDER)})

func TestPart1(t *testing.T) {
	runner.Expect(t, part1(input), ${goAnswer(part1?.answer)})
}

func TestPart2(t *testing.T) {
	t.Skip("remove once part 2 unlocks (\`pnpm new ${day}\` again prints the guessed answer)")
	runner.Expect(t, part2(input), 0)
}
`;

// ------------------------------------------------------------------ commands

const TEMPLATES: Record<
  Lang,
  { solution: () => string; test: (day: number, p?: PuzzlePart) => string }
> = {
  ts: { solution: tsSolution, test: tsTest },
  go: { solution: goSolution, test: goTest },
};

const TEST_HINT: Record<Lang, (day: number) => string> = {
  ts: (day) => `pnpm test:watch day${pad(day)}`,
  go: (day) => `go test ./src/day${pad(day)}/go`,
};

async function writeIfMissing(file: string, content: string) {
  if (existsSync(file)) return false;
  await writeFile(file, content);
  console.log(`✔ created ${path.relative(ROOT, file)}`);
  return true;
}

async function cmdNew(day: number, langs: Lang[]) {
  const remaining = unlockTime(day).getTime() - Date.now();
  if (remaining > 0) {
    const h = Math.floor(remaining / 3_600_000);
    const m = Math.floor((remaining % 3_600_000) / 60_000);
    throw new Error(`Day ${day} unlocks in ${h}h ${m}m.`);
  }

  try {
    await ensureInput(day);
  } catch (error) {
    console.warn(`⚠ input not downloaded: ${(error as Error).message}`);
  }

  let parts: PuzzlePart[] = [];
  try {
    parts = parsePuzzle(await aocFetch(`${BASE_URL}/${day}`, { requireSession: false }));
  } catch (error) {
    console.warn(`⚠ couldn't read the puzzle page: ${(error as Error).message}`);
  }

  let createdTest = false;
  for (const lang of langs) {
    const { solution, test } = TEMPLATES[lang];
    const dir = langDir(day, lang);
    await mkdir(dir, { recursive: true });
    await writeIfMissing(path.join(dir, SOLUTION_FILE[lang]), solution());
    if (await writeIfMissing(path.join(dir, TEST_FILE[lang]), test(day, parts[0]))) {
      createdTest = true;
    }
  }

  if (!createdTest && parts[1]) {
    const { example, answer } = parts[1];
    console.log(`\nPart 2 is unlocked. Guessed example answer: ${answer ?? '?'}`);
    if (example && example !== parts[0]?.example) {
      console.log('Part 2 introduces a new example:\n');
      console.log(example);
    }
  }

  console.log(`\nPuzzle:  ${BASE_URL}/${day}`);
  for (const lang of langs) console.log(`Test:    ${TEST_HINT[lang](day)}`);
  console.log(`Solve:   pnpm solve ${day}${langs.length === 1 ? ` --lang ${langs[0]}` : ''}`);
}

async function solveTs(day: number, parts: (1 | 2)[]) {
  const solution = path.join(langDir(day, 'ts'), SOLUTION_FILE.ts);
  const input = (await readFile(inputPath(day), 'utf8')).trimEnd();
  const mod = (await import(pathToFileURL(solution).href)) as Record<
    string,
    (input: string) => unknown
  >;
  for (const p of parts) {
    const fn = mod[`part${p}`];
    if (typeof fn !== 'function') continue;
    const start = performance.now();
    const result = await fn(input);
    const ms = performance.now() - start;
    console.log(`  part ${p} [ts]: ${String(result)}  (${ms.toFixed(1)} ms)`);
  }
}

function solveGo(day: number, parts: (1 | 2)[]) {
  const args = ['run', `./src/day${pad(day)}/go`, inputPath(day)];
  if (parts.length === 1) args.push(String(parts[0]));
  const { status, error } = spawnSync('go', args, { cwd: ROOT, stdio: 'inherit' });
  if (error) throw new Error(`couldn't run go: ${error.message}`);
  if (status !== 0) throw new Error(`go run exited with code ${status}`);
}

async function cmdSolve(day: number, part?: 1 | 2, langs?: Lang[]) {
  const available = LANGS.filter((lang) =>
    existsSync(path.join(langDir(day, lang), SOLUTION_FILE[lang])),
  );
  const selected = langs ?? available;
  const missing = selected.filter((lang) => !available.includes(lang));
  if (selected.length === 0 || missing.length > 0) {
    const what = missing.length > 0 ? `${missing.join('/')} solution` : 'solution';
    throw new Error(
      `No ${what} for day ${day}. Run: pnpm new ${day}${langs ? ` --lang ${missing[0] ?? langs[0]}` : ''}`,
    );
  }
  await ensureInput(day);

  const parts: (1 | 2)[] = part ? [part] : [1, 2];
  console.log(`Day ${day}`);
  for (const lang of selected) {
    if (lang === 'ts') await solveTs(day, parts);
    else solveGo(day, parts);
  }
}

async function main() {
  const { command, day, part, langs } = parseArgs(process.argv.slice(2));
  if (command === 'new') await cmdNew(day, langs ?? parseLangs(process.env.AOC_LANG ?? 'ts'));
  else if (command === 'solve') await cmdSolve(day, part, langs);
  else throw new Error(`Unknown command "${command}". Use "new" or "solve".`);
}

main().catch((error: Error) => {
  console.error(`✖ ${error.message}`);
  process.exitCode = 1;
});
