import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const names = readdirSync(inDir).filter((n) => n.endsWith('.in')).sort();
const name = names[0];
const id = name.slice(0, -3);
const buf = readFileSync(join(inDir, name));

// Byte value table: digits map to 0-9, ASCII letters (either case) to 10-35,
// every other byte to 255. Space and LF are handled before the lookup.
const tbl = new Uint8Array(256).fill(255);
for (let i = 0; i < 10; i++) tbl[48 + i] = i;
for (let i = 0; i < 26; i++) {
  tbl[65 + i] = 10 + i;
  tbl[97 + i] = 10 + i;
}

// Longest answer line is "XX INVALID\n" (11 bytes) and there is at most one
// line per input byte, so this buffer always has room.
const out = Buffer.allocUnsafe(buf.length * 11 + 11);
let o = 0;

// Per-line state, reset at every LF.
let len = 0; // non-space bytes seen on this line
let c0 = 0; // first letter, upper-cased byte
let c1 = 0; // second letter, upper-cased byte
let v0 = 0; // value of first letter (10-35)
let v1 = 0; // value of second letter (10-35)
let d2 = 0; // first check digit (0-9)
let d3 = 0; // second check digit (0-9)
let rem = 0; // running mod-97 remainder over the characters from position 4 on
let state = 0; // 0 = undecided, 1 = answer is XX INVALID, 2 = answer is CC INVALID

function emit() {
  if (state === 1 || len < 2) {
    out[o++] = 88; out[o++] = 88; out[o++] = 32; // "XX "
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10; // "INVALID\n"
    return;
  }
  out[o++] = c0; out[o++] = c1; out[o++] = 32;
  let valid = false;
  if (state === 0 && len >= 15) {
    // Fold the first four characters in at the end, as the IBAN rule moves
    // them there: two letters (two digits each), then the check digits.
    let r = rem % 97;
    r = (r * 100 + v0) % 97;
    r = (r * 100 + v1) % 97;
    r = (r * 10 + d2) % 97;
    r = (r * 10 + d3) % 97;
    valid = r === 1;
  }
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;
}

const n = buf.length;
let i = 0;
lines: while (i < n) {
  len = 0;
  rem = 0;
  state = 0;

  // First four significant characters: the two letters and the check digits.
  // Handling them apart keeps the per-character loop below free of position
  // checks for the characters that make up most of every line.
  while (i < n && len < 4) {
    const b = buf[i++];
    if (b === 10) { emit(); continue lines; }
    if (b === 32) continue;
    const v = tbl[b];
    len++;
    if (len === 1) {
      if (v < 10 || v === 255) { state = 1; break; }
      v0 = v;
      c0 = b >= 97 ? b - 32 : b;
    } else if (len === 2) {
      if (v < 10 || v === 255) { state = 1; break; }
      v1 = v;
      c1 = b >= 97 ? b - 32 : b;
    } else if (len === 3) {
      if (v > 9) { state = 2; break; }
      d2 = v;
    } else {
      if (v > 9) { state = 2; break; }
      d3 = v;
    }
  }
  if (i >= n) { emit(); break; }
  if (state !== 0) {
    // The answer is already decided; jump straight to the line's LF.
    const nl = buf.indexOf(10, i);
    if (nl === -1) { i = n; emit(); break; }
    i = nl + 1;
    emit();
    continue;
  }

  // Remaining characters: fold each into the running remainder.
  while (i < n) {
    const b = buf[i++];
    if (b === 10) { emit(); continue lines; }
    if (b === 32) continue;
    const v = tbl[b];
    len++;
    if (v === 255 || len > 34) {
      state = 2;
      const nl = buf.indexOf(10, i);
      if (nl === -1) { i = n; emit(); break lines; }
      i = nl + 1;
      emit();
      continue lines;
    }
    rem = v < 10 ? rem * 10 + v : rem * 100 + v;
    // Reduce late: rem stays below 10^13 before a fold, so one fold keeps it
    // under 10^15, well inside the exactly-representable integer range.
    if (rem >= 10000000000000) rem %= 97;
  }
  // The brief guarantees a trailing LF, but answer a final unterminated line
  // the same way if one ever appears.
  emit();
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, id + '.out'), out.subarray(0, o));
