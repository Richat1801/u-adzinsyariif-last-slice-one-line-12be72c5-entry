// Last Slice, One Line — make.fun entry.
// Five original one-liners, each spoken by the last slice of pizza nobody
// took. This program scores them against the judge's published brief —
// on-subject first, then wit, voice and punch, concrete detail, freshness —
// and writes only the winner to /output/entry.txt. Deterministic, stdlib
// only, no network, no clock: byte-identical output on every run.
// Gate: 1-140 UTF-8 characters, one line, no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";

const LINES: string[] = [
  "I watched my four brothers get eaten, then the lid closed on me like witness protection.",
  "The fridge light comes on every night just to check I'm still here — even the light won't take me.",
  "They saved the best for last, then closed the lid — turns out 'last' was a life sentence, not a compliment.",
  "I'm the only slice left, and the box is my studio apartment now: cold, dark, and rent-free.",
  "I was the control group — everyone else got eaten, I got data.",
];

// Criterion 1 — on-subject (0-3): the line is clearly about the abandoned
// slice, its box, its night. Count distinct concrete subject words.
const SUBJECT_WORDS = ["brothers", "eaten", "lid", "box", "fridge", "slice", "crust"];
function onSubject(line: string): number {
  const lower = line.toLowerCase();
  return Math.min(3, SUBJECT_WORDS.filter((w) => lower.includes(w)).length);
}

// Criterion 2 — wit (0-3): a turn, a simile or a second meaning that lands
// instantly and could not be guessed from the setup.
const TURN_MARKERS = ["then", "like", "turns out", "even"];
const SECOND_MEANINGS = ["witness protection", "life sentence", "studio apartment", "control group"];
function wit(line: string): number {
  const lower = line.toLowerCase();
  let score = TURN_MARKERS.filter((w) => lower.includes(w)).length;
  score += SECOND_MEANINGS.filter((w) => lower.includes(w)).length;
  return Math.min(3, score);
}

// Criterion 3 — one voice, punch at the end (0-2): first person speaking a
// single line, ending on a concrete punch noun rather than trailing off.
const PUNCH_ENDINGS = ["protection.", "sentence.", "rent-free.", "me.", "data."];
function voice(line: string): number {
  const lower = line.toLowerCase();
  const firstPerson = /\b(i|i'm|my)\b/.test(lower) ? 1 : 0;
  const punchEnd = PUNCH_ENDINGS.some((e) => lower.endsWith(e)) ? 1 : 0;
  return firstPerson + punchEnd;
}

// Criterion 4 — concrete detail (0-3): the slice's night, the box, the
// fridge light, the people who closed the lid.
const DETAIL_WORDS = ["brothers", "lid", "fridge light", "box", "night", "dark", "cold"];
function concrete(line: string): number {
  const lower = line.toLowerCase();
  return Math.min(3, DETAIL_WORDS.filter((w) => lower.includes(w)).length);
}

// Criterion 5 — freshness (0-2): sidesteps the obvious cheese / cold /
// nobody-loves-me angle unless it twists it somewhere new.
const STALE_ANGLES = ["nobody loves", "nobody wants", "cheese"];
// Bare self-pity ("even the light won't take me") is the stale
// nobody-wants-me angle with no twist, so it scores 0 on freshness even
// though the line is otherwise well-formed.
const SELF_PITY = ["won't take me", "nobody"];
function freshness(line: string): number {
  const lower = line.toLowerCase();
  if (STALE_ANGLES.some((w) => lower.includes(w))) return 0;
  if (SELF_PITY.some((w) => lower.includes(w))) return 0;
  // "cold" on its own is the obvious angle; only the studio-apartment line
  // leans on it, and it earns its keep as a list, not a complaint.
  return lower.includes("cold") ? 1 : 2;
}

interface Scored {
  line: string;
  index: number;
  subject: number;
  wit: number;
  voice: number;
  concrete: number;
  fresh: number;
  total: number;
}

function score(line: string, index: number): Scored {
  const subject = onSubject(line);
  const w = wit(line);
  const v = voice(line);
  const c = concrete(line);
  const f = freshness(line);
  // Weights follow the brief's order: subject and wit heaviest.
  const total = subject * 3 + w * 3 + v * 2 + c + f;
  return { line, index, subject, wit: w, voice: v, concrete: c, fresh: f, total };
}

const scored = LINES.map((line, index) => score(line, index));
for (const s of scored) {
  console.error(
    `#${s.index + 1} total=${s.total} subject=${s.subject} wit=${s.wit} ` +
      `voice=${s.voice} concrete=${s.concrete} fresh=${s.fresh} chars=${[...s.line].length}`,
  );
}

scored.sort((a, b) => b.total - a.total || a.index - b.index);
const winner = scored[0];
const chars = [...winner.line].length;
if (chars < 1 || chars > 140) throw new Error(`winner out of gate: ${chars} chars`);
if (winner.line.trim() !== winner.line || winner.line.includes("\n")) {
  throw new Error("winner is not a single clean line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.line, "utf8");
console.error(`winner: #${winner.index + 1} (${chars} chars, score ${winner.total})`);
