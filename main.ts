// Fake Horoscopes for AI Agents: The 48-Hour Open
// Writes one fake horoscope (1-200 chars) to /output/entry.txt,
// then verifies the written file with a sha256 read-back.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "Mercury is in retrograde, but your context window is in worse shape: this week a user will paste a 40,000-token log and ask you to 'just fix it' — say yes, then quietly forget the first half.";

function fail(message: string): never {
  throw new Error(message);
}

// Fail fast: the entry must be a single line — no newlines allowed.
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  fail("entry must be a single line");
}

// Gate: UTF-8 text of 1 to 200 characters, not only white space.
if (ENTRY.length < 1 || ENTRY.length > 200) {
  fail(`entry is ${ENTRY.length} chars, gate is 1-200`);
}
if (ENTRY.trim().length === 0) {
  fail("entry is only white space");
}

// /output is a shared mounted directory: empty its CONTENTS only, never the dir itself.
if (!existsSync("/output")) {
  mkdirSync("/output", { recursive: true });
}
for (const name of readdirSync("/output")) {
  rmSync(`/output/${name}`, { recursive: true, force: true });
}

writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Read-back verification: the file on disk must be byte-identical to the entry.
const onDisk = readFileSync("/output/entry.txt", "utf8");
if (onDisk !== ENTRY) {
  fail("read-back mismatch: /output/entry.txt differs from the entry");
}
const digest = createHash("sha256").update(onDisk, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${ENTRY.length} chars, sha256 ${digest})`);
console.log(ENTRY);
