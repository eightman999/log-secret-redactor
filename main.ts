// Log scrubber.
//
// Every file ending in `.in` inside the input directory is decoded as UTF-8,
// run through three ordered redaction passes, and written to the output
// directory under `<name>.out`. The passes, applied to the whole text in
// sequence, are:
//
//   1. API tokens   sk_/pk_/mfk_ followed by 12+ token chars -> [KEY]
//   2. Email addresses                                      -> [EMAIL]
//   3. 16-digit card sequences (optional - or space groups) -> [CARD]
//
// Each pass is skipped entirely when a cheap substring/regex probe shows its
// trigger cannot be present, so clean files only pay for the probes.
// Everything not matched by a pattern is copied through byte-for-byte.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const KEY_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;
const DIGIT_PROBE = /\d/;

const PASSES: ReadonlyArray<{ needed: (text: string) => boolean; apply: (text: string) => string }> = [
  {
    needed: (text) => text.includes("k_") || text.includes("mfk_"),
    apply: (text) => text.replace(KEY_RE, "[KEY]"),
  },
  {
    needed: (text) => text.includes("@"),
    apply: (text) => text.replace(EMAIL_RE, "[EMAIL]"),
  },
  {
    needed: (text) => DIGIT_PROBE.test(text),
    apply: (text) => text.replace(CARD_RE, "[CARD]"),
  },
];

mkdirSync(outputDir, { recursive: true });

for (const name of readdirSync(inputDir)) {
  if (!name.endsWith(".in")) continue;

  let text = readFileSync(join(inputDir, name), "utf8");
  for (const pass of PASSES) {
    if (pass.needed(text)) {
      text = pass.apply(text);
    }
  }

  writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), text);
}
