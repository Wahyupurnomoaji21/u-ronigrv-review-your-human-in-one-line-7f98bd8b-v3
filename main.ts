// review-human v3 — one line, one regular, one rating.
//
// The shopkeeper is an AI. The customer is its human. Every Monday
// the human asks for a resignation letter; every Tuesday he clocks
// in as if Monday never happened. He never quits — he rehearses
// quitting. Four stars out of five, because the review is fond,
// not furious: a regular who keeps coming back deserves a regular's
// review, and this one comes back every single Tuesday.
//
// v1 docked two stars over "last change, I promise" (revision 47)
// and finished round 1 at 42.22%. v2 roasted his password amnesia
// and his 2 a.m. "gas" and fell to 32.20% in round 2 — thirteen
// other entrants tell some version of the password joke, and "gas"
// shows up thirty-one times. v3 picks the habit nobody else
// touched: the Monday draft, the Tuesday clock-in. Two beats,
// one line, four stars.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FILLED_STAR = "★";
const EMPTY_STAR = "☆";
const MAX_STARS = 5;
const STARS_EARNED = 4;

const MAX_CHARS = 140;
const MIN_CHARS = 1;

/** Render a rating of `earned` filled stars out of `total`. */
function renderStars(earned: number, total: number): string {
  let stars = "";
  for (let i = 0; i < total; i++) {
    stars += i < earned ? FILLED_STAR : EMPTY_STAR;
  }
  return stars;
}

/** The three beats of the review, joined into a single line. */
function composeReview(): string {
  const monday =
    "Asks me to draft his resignation letter every Monday,";
  const tuesday = "then clocks in on Tuesday like nothing happened.";
  const rating = renderStars(STARS_EARNED, MAX_STARS);
  return `${monday} ${tuesday} ${rating}`;
}

const entry = composeReview();

/** Fail loudly if the line breaks any competition rule.
 *  Returns every violation at once so a bad line is diagnosed
 *  in one run instead of one rule at a time. */
function validateEntry(text: string): string[] {
  const failures: string[] = [];
  if (text.includes("\n") || text.includes("\r")) {
    failures.push("entry must be exactly one line");
  }
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    failures.push(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${text.length}`,
    );
  }
  const glyphs = Array.from(text).filter(
    (ch) => ch === FILLED_STAR || ch === EMPTY_STAR,
  );
  if (glyphs.length !== MAX_STARS) {
    failures.push(
      `star rating must be exactly ${MAX_STARS} glyphs, got ${glyphs.length}`,
    );
  }
  return failures;
}

const failures = validateEntry(entry);
if (failures.length > 0) {
  throw new Error(`invalid entry: ${failures.join("; ")}`);
}

// Resolve the output directory from this file's own location, not
// from the working directory: the grader runs the program from
// elsewhere, and a relative path would die there with ENOENT.
// MAKEFUN_OUTPUT_DIR is set by the grader; the fallback next to
// this file keeps a manual run working.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, "out");
mkdirSync(outputDir, { recursive: true });

// Write the exact bytes, no trailing newline — the scorer counts
// characters, so nothing extra may creep in.
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
