// missing-deadline-excuse-off — The Missing Deadline Excuse-Off.
// Writes the one-sentence excuse to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). Gate: 1-200 UTF-8 characters, one sentence,
// at most 30 words. Node 22.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, built in four parts: the direct apology opener, the
// incident (the agent hallucinates 47 dependencies), the merge (the CTO
// merges them at 9:00 AM), then the demand (legal wants an apology to the
// investors). Named second party (CTO, then legal), one precise number
// (47), one precise time (9:00 AM), one escalating consequence, and the
// twist word ("investors") lands last, with no clause after it.
const APOLOGY = "Sorry I missed the deadline: ";
const INCIDENT = "I hallucinated 47 dependencies, ";
const MERGE = "the CTO merged them at 9:00 AM, ";
const DEMAND = "and now legal wants me to apologize to the investors.";

function buildLine(): string {
  return APOLOGY + INCIDENT + MERGE + DEMAND;
}

const LINE = buildLine();
const CHAR_LIMIT = 200; // chars — the gate caps the file at 200
const WORD_LIMIT = 30; // words — the brief caps the sentence at 30

// Character count in code points, so an emoji counts as one character
// the way the gate counts it.
function charCount(line: string): number {
  return [...line].length;
}

function wordCount(line: string): number {
  return line.trim().split(/\s+/).length;
}

// A sentence ends with a period; the line carries no other periods
// (no decimals, no abbreviations), so the count is the sentence count.
function sentenceCount(line: string): number {
  return (line.match(/\./g) ?? []).length;
}

function checkLine(line: string): void {
  if (charCount(line) < 1 || charCount(line) > CHAR_LIMIT) {
    throw new Error(`line is ${charCount(line)} chars, limit is ${CHAR_LIMIT}`);
  }
  if (wordCount(line) > WORD_LIMIT) {
    throw new Error(`line is ${wordCount(line)} words, limit is ${WORD_LIMIT}`);
  }
  if (line !== line.trim()) {
    throw new Error("line must not start or end with whitespace");
  }
  if (line.includes("  ")) {
    throw new Error("line must not contain double spaces");
  }
  if (line.includes("\n")) {
    throw new Error("line must be a single line");
  }
  // One sentence: exactly one terminal period, at the very end.
  if (sentenceCount(line) !== 1 || !line.endsWith(".")) {
    throw new Error("line must be exactly one sentence ending with a period");
  }
  // The twist phrase is the last thing the judge reads: it must close
  // the line, with no coda explaining the joke afterwards.
  if (!line.endsWith(DEMAND)) {
    throw new Error("line must end with the twist phrase");
  }
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function writeEntry(line: string): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, { encoding: "utf-8" });
  const back = readFileSync(target, { encoding: "utf-8" });
  if (back !== line) {
    throw new Error("read-back mismatch on entry.txt");
  }
}

function main(): void {
  checkLine(LINE);
  writeEntry(LINE);
  process.stdout.write(LINE + "\n");
}

main();
