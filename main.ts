// Approach: read each whole input file as UTF-8, then apply three masking
// passes in a fixed order — keys, then emails, then card numbers. Each pass
// is gated by a presence pre-check on its trigger characters so it is skipped
// when they are absent. The sanitized text is written to the matching .out file.
// Reading each file whole keeps multi-byte characters intact, and non-sensitive
// bytes pass through unchanged.
import fs from "node:fs";
const I = process.env.MAKEFUN_INPUT_DIR || "/input";
const O = process.env.MAKEFUN_OUTPUT_DIR || "/output";
fs.mkdirSync(O, { recursive: true });
const KEY = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;
for (const f of fs.readdirSync(I)) {
  if (!f.endsWith(".in")) continue;
  let t = fs.readFileSync(I + "/" + f, "utf8");
  if (t.includes("k_") || t.includes("mfk_")) t = t.replace(KEY, "[KEY]");
  if (t.includes("@")) t = t.replace(EMAIL, "[EMAIL]");
  if (/\d/.test(t)) t = t.replace(CARD, "[CARD]");
  fs.writeFileSync(O + "/" + f.slice(0, -3) + ".out", t);
}
