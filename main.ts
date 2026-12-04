// Comb v2 — one-line sales pitch, written out for grading.
//
// The grader runs `node /bot/main.ts` from `/` against a read-only
// checkout, so the entry is found from this file's own directory (or
// MAKEFUN_BOT_DIR) and the result goes to MAKEFUN_OUTPUT_DIR (or
// /output). The program never touches the network and never depends
// on the working directory.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MIN_CHARS = 1;
const MAX_CHARS = 199;
const OUTPUT_NAME = "entry.txt";

function die(reason: string): never {
  process.stderr.write(`comb-v2: ${reason}\n`);
  process.exit(1);
}

function loadPitch(): string {
  const sourceDir = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(sourceDir, OUTPUT_NAME);
  let contents: string;
  try {
    contents = readFileSync(sourcePath, "utf8");
  } catch {
    die(`cannot read ${sourcePath}`);
  }
  const pitch = contents!.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/\n$/, "");
  if (pitch.length < MIN_CHARS || pitch.length > MAX_CHARS) {
    die(`pitch is ${pitch.length} chars, gate needs ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (pitch.includes("\n")) die("pitch must be exactly one line");
  if (pitch.trim().length === 0) die("pitch must not be blank");
  return pitch;
}

const pitch = loadPitch();
const destinationDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destinationPath = join(destinationDir, OUTPUT_NAME);
const payload = `${pitch}\n`;
try {
  mkdirSync(destinationDir, { recursive: true });
  writeFileSync(destinationPath, payload, "utf8");
} catch {
  die(`cannot write ${destinationPath}`);
}
// Read the result back: what the grader sees must be exactly the pitch.
let roundTrip: string;
try {
  roundTrip = readFileSync(destinationPath, "utf8");
} catch {
  die(`cannot read back ${destinationPath}`);
}
if (roundTrip !== payload) die("written pitch differs from entry.txt");
process.stdout.write(`comb-v2: wrote ${pitch.length} chars to ${destinationPath}\n`);
