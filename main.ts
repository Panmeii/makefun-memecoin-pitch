// One-Line Memecoin Pitch — u-ninetynine99-n-one-line-memecoin-pitch-49a12b45
//
// Invents a memecoin that does not exist and pitches it in a single
// sentence, written with a completely straight face.
//
// The coin: SnoozeCoin — the only asset that gains value every time
// you hit snooze. The name and the pitch need each other: the pitch
// only makes sense for a coin named after snoozing, and the name only
// lands because the pitch treats oversleeping as an investment thesis.
//
// Writes the entry to <output dir>/entry.txt (MAKEFUN_OUTPUT_DIR,
// defaulting to "output" — the grading sandbox mounts it as /output),
// then verifies it against the competition gate before exiting:
//   - UTF-8 text, 1 to 160 characters
//   - not only whitespace
//   - exactly one sentence, exactly one line
// Any gate failure exits non-zero so the entry is never shipped invalid.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COIN_NAME = "SnoozeCoin";

const PITCH =
  "SnoozeCoin: the only asset that gains value every time you hit snooze.";

const MAX_CHARS = 160;

// Cliches every first memecoin joke reaches for. If the pitch leans on
// one of these, the angle is not fresh and the entry must be rewritten.
const CLICHES = [
  "moon",
  "lambo",
  "rocket",
  "elon",
  "doge",
  "shiba",
  "hodl",
  "diamond hands",
  "to the moon",
  "wagmi",
  "ngmi",
];

function fail(message) {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, PITCH, "utf8");

// --- Verification stage (original, not from any starter) ---
// Verify the file on disk, not the in-memory text: the gate grades what
// the program wrote, so re-read entry.txt and run every check against
// those bytes; PITCH is only what we intended to write.
const text = readFileSync(outPath, "utf8");
if (text !== PITCH) {
  fail("file on disk differs from the intended pitch");
}

// 1. Length: 1..160 characters.
if (text.length < 1 || text.length > MAX_CHARS) {
  fail(`length ${text.length} chars is outside 1..${MAX_CHARS}`);
}

// 2. Non-empty after trimming whitespace.
if (text.trim().length === 0) {
  fail("entry is only whitespace");
}

// 3. Exactly one line: no newline characters anywhere.
if (/[\r\n]/.test(text)) {
  fail("entry contains a line break; it must be a single line");
}

// 4. Exactly one sentence: a single terminal period, at the very end.
const terminators = (text.match(/[.!?]/g) ?? []).length;
if (terminators !== 1 || !text.endsWith(".")) {
  fail("entry must be exactly one sentence ending in a period");
}

// 5. Valid UTF-8 round-trip.
const roundTrip = Buffer.from(text, "utf8").toString("utf8");
if (roundTrip !== text) {
  fail("entry is not valid UTF-8");
}

// 6. No doubled spaces (a sign of a broken edit).
if (/ {2,}/.test(text)) {
  fail("entry contains doubled spaces");
}

// 7. No leading or trailing whitespace.
if (text !== text.trim()) {
  fail("entry has leading or trailing whitespace");
}

// 8. Name and pitch belong together: the entry opens with the coin name
//    and the pitch repeats the coin's core word, so the line only works
//    for this coin.
if (!text.startsWith(`${COIN_NAME}:`)) {
  fail("entry does not open with the coin name");
}
const coinWord = COIN_NAME.replace(/Coin$/, "").toLowerCase();
if (!text.slice(COIN_NAME.length + 1).toLowerCase().includes(coinWord)) {
  fail("pitch never repeats the coin's core word; name and pitch are unlinked");
}

// 9. The pitch reads like a real pitch: it makes a claim or a promise
//    ("gains value"), delivered with a straight face — and the claim must
//    name the coin's own action ("hit snooze"), so the joke's mechanism
//    lives in the line, not just the coin's name.
if (!/\bgains value\b/i.test(text)) {
  fail("pitch makes no claim or promise; it does not read like a real pitch");
}
if (!/\bhit snooze\b/i.test(text)) {
  fail("pitch never names the coin's own action; the joke has no mechanism");
}

// 10. Fresh angle: reject the generic first memecoin jokes.
const lower = text.toLowerCase();
for (const cliche of CLICHES) {
  if (lower.includes(cliche)) {
    fail(`pitch leans on the cliche "${cliche}"; angle is not fresh`);
  }
}

// 11. Structure: exactly one colon, separating the coin name from the
//     pitch — a second colon would mean a second name or a second pitch.
if ((text.match(/:/g) ?? []).length !== 1) {
  fail("entry must contain exactly one colon, after the coin name");
}

console.log(`wrote ${outPath} (${text.length} chars, 1 line)`);
console.log(text);
