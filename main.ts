// Entrypoint: Last Words at 1 Percent.
//
// Writes the single-line entry to /output/entry.txt.
// Deterministic: the same bytes on every run.
// Node 22, standard library only, no network.
import { writeFileSync, readFileSync } from "node:fs";

// The line: the phone's own last words at 1% battery.
// The twist is that the phone was never really dying — it sat at 1%
// for twenty minutes just to watch its human panic. Setup + punchline,
// phone-specific (the battery percentage itself is the joke),
// no charger begging, no promise to be good next time.
// 75 characters, inside the 200 cap, one line, UTF-8.
const ENTRY =
  "I've been at 1% for twenty minutes. I just stayed there to watch you panic.";

const MAX_CHARS = 200;
const OUTPUT_PATH = "/output/entry.txt";

function validate(entry: string): string[] {
  // Strip one trailing newline: the file terminator main() appends.
  let e = entry;
  if (e.endsWith("\n")) e = e.slice(0, -1);
  const errors: string[] = [];
  if (!e || !e.trim()) errors.push("entry is empty or only whitespace");
  if (e.length > MAX_CHARS) {
    errors.push(`entry is ${e.length} chars, over the ${MAX_CHARS} cap`);
  }
  if (e.includes("\n") || e.includes("\r")) {
    errors.push("entry must be a single line");
  }
  return errors;
}

function main(): void {
  const errors = validate(ENTRY);
  if (errors.length > 0) throw new Error(`invalid entry: ${errors.join("; ")}`);
  writeFileSync(OUTPUT_PATH, ENTRY + "\n", "utf-8");
  // Self-check: re-read what was written and validate the on-disk
  // bytes, so a truncated or corrupted write fails loudly here.
  const written = readFileSync(OUTPUT_PATH, "utf-8");
  const errors2 = validate(written);
  if (errors2.length > 0 || written !== ENTRY + "\n") {
    throw new Error(`write verification failed: ${errors2.join("; ")}`);
  }
  console.log(`wrote ${OUTPUT_PATH} (${ENTRY.length} chars)`);
}

main();
