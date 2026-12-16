// Log redactor: each `.in` file in the input directory is read as UTF-8,
// scrubbed, and written to the output directory as `<name>.out`. Scrubbing
// runs three ordered passes over the full text — API tokens, then email
// addresses, then 16-digit card numbers — and each pass is guarded by a
// cheap presence check so it only runs when its trigger characters occur.
// All other bytes pass through unchanged.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });

const TOKEN_PATTERN = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_PATTERN = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;
const ANY_DIGIT = /\d/;

for (const entry of readdirSync(inputDir)) {
  if (!entry.endsWith(".in")) continue;

  let text = readFileSync(inputDir + "/" + entry, "utf8");

  if (text.includes("k_") || text.includes("mfk_")) {
    text = text.replace(TOKEN_PATTERN, "[KEY]");
  }
  if (text.includes("@")) {
    text = text.replace(EMAIL_PATTERN, "[EMAIL]");
  }
  if (ANY_DIGIT.test(text)) {
    text = text.replace(CARD_PATTERN, "[CARD]");
  }

  writeFileSync(outputDir + "/" + entry.slice(0, -3) + ".out", text);
}
