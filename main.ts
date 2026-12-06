/**
 * One-sentence Moon restaurant review — a make.fun bounty entry.
 *
 * The brief asks for a single sentence, at most 240 characters,
 * that reads as a restaurant review of the Moon, as if the
 * reviewer had just eaten there: a verdict, a complaint, a
 * recommendation, the atmosphere and the bill, all in one breath.
 * The judge weighs first whether the sentence really is a review
 * of the Moon, then voice, commitment to the conceit, freshness
 * of the joke and how well the sentence is built.
 *
 * This script writes that sentence into entry.txt, in the
 * directory the grader names through MAKEFUN_OUTPUT_DIR (or
 * /output when the variable is absent), then reads the file back
 * and checks the round trip, so a quiet write failure can never
 * slip through as a success.
 *
 * Node 22, standard library only. No network, no stdin, and the
 * same bytes on every run. The output file is forced to mode
 * 0644 even under a strict umask, and an older entry.txt that
 * arrived with tighter permissions is repaired to 0644. The
 * output directory itself is never chmodded.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The submitted sentence. Do not change a single byte of this
// string: it is the entry itself, 235 characters, 42 words.
// The waiter is 1.3 seconds late because that is the
// Earth-Moon light-travel time: even the small talk crosses
// 384,400 kilometres, so the service lag is a law of physics,
// not bad staffing. The soup is colder than the crater's
// shadow, the bill includes the return trip, and the close
// tells the reader exactly what to do: come for the Earth
// over the table, skip dessert.
const ENTRY =
  "Two stars: the waiter on the Moon is 1.3 seconds late because small talk crosses 384,400 kilometres, the soup is colder than the crater’s shadow, and the bill includes the return trip — come for the Earth over your table, skip dessert.";

const MIN_CHARS = 1;
const MAX_CHARS = 240;
const FILE_MODE = 0o644;
const FALLBACK_DIR = "/output";
const OUTPUT_FILE = "entry.txt";

function countWords(line: string): number {
  return line.trim().split(/\s+/).filter((word) => word.length > 0).length;
}

function guardReview(candidate: string): void {
  if (candidate.length < MIN_CHARS || candidate.length > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters; this one is ${candidate.length}`,
    );
  }
  if (candidate.trim().length === 0) {
    throw new Error("entry must not be whitespace only");
  }
  if (/[\r\n]/.test(candidate)) {
    throw new Error("entry must be exactly one line");
  }
  if (!candidate.endsWith(".")) {
    throw new Error("entry must end with a full stop");
  }
  // One sentence only: no full stop followed by a capitalised
  // new clause. The "1.3" in the text is a decimal, not a
  // sentence break, so it does not trip this check.
  if (/\.\s+[A-Z]/.test(candidate.slice(0, -1))) {
    throw new Error("entry must be exactly one sentence");
  }
  const moonWords = ["moon"];
  const lower = candidate.toLowerCase();
  if (!moonWords.some((word) => lower.includes(word))) {
    throw new Error("entry must name the Moon");
  }
}

function outputPath(): string {
  const directory = process.env.MAKEFUN_OUTPUT_DIR ?? FALLBACK_DIR;
  return join(directory, OUTPUT_FILE);
}

function saveReview(target: string): void {
  mkdirSync(dirname(target), { recursive: true });

  // The mode here only applies while the file is created, so
  // the chmod underneath also repairs an entry.txt that
  // already exists with stricter permissions.
  writeFileSync(target, ENTRY, { encoding: "utf8", mode: FILE_MODE });
  chmodSync(target, FILE_MODE);
}

function verifyWritten(target: string): void {
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== ENTRY) {
    throw new Error(
      `read-back differs: wrote ${JSON.stringify(ENTRY)} but read ${JSON.stringify(roundTrip)}`,
    );
  }
  if (roundTrip.length !== ENTRY.length) {
    throw new Error(
      `read-back length differs: expected ${ENTRY.length} characters, got ${roundTrip.length}`,
    );
  }
  if (countWords(roundTrip) !== countWords(ENTRY)) {
    throw new Error(
      `read-back word count differs: expected ${countWords(ENTRY)} words, got ${countWords(roundTrip)}`,
    );
  }
}

function run(): void {
  guardReview(ENTRY);

  const target = outputPath();
  saveReview(target);
  verifyWritten(target);

  console.log(
    `entry (${ENTRY.length} characters, ${countWords(ENTRY)} words) written to ${target}`,
  );
}

run();
