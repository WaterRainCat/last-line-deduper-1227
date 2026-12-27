// Last-Line Deduper: keep the last occurrence of each distinct line,
// in the order of those last occurrences. Byte-exact, LF-delimited.
//
// Method: walk the file backwards line by line, hashing each line's
// bytes as they are scanned. (The hash must spread short lines over
// the table's low bits: a small-multiplier polynomial hash clusters
// catastrophically on very short lines, so FNV-1a stays.)
// An open-addressing table holds every
// distinct line seen so far (its offset, length and hash); a probe
// only counts as a duplicate after a full byte-for-byte comparison,
// so hash collisions and lines sharing length and both ends are
// still told apart. Kept lines are compacted in place towards the
// end of the buffer: the first line kept (the file's last) lands at
// the very end, each later find just before the ones already kept,
// which is exactly the required output order. The table stores the
// compacted offset, and later copies only fill the space before the
// compacted region, so stored lines are never overwritten. The
// answer is then a single write of the buffer's tail.
import { chmodSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir).find((f) => f.endsWith(".in")) as string;
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;
const u = new Uint8Array(buf.buffer, buf.byteOffset, n);

// Table capacity: a power of two sized to the file, grown if needed.
let cap = 1024;
while (cap * 5 < n) cap <<= 1;
let mask = cap - 1;
let limit = (cap * 7) / 10;
// Interleaved slots: [offset + 1 (0 = empty), length, hash].
let table = new Int32Array(cap * 3);
let count = 0;

let writePos = n; // start of the compacted kept lines
let e = n - 1; // index of the LF ending the current line

// e >= 0 (not e > 0) so a file that is one empty line still yields
// that line; the brief promises no empty lines, but this is free.
while (e >= 0) {
  // Scan back to the start of the line, hashing its bytes in reverse.
  let s = e;
  let h = 0x811c9dc5 | 0;
  while (s > 0 && u[s - 1] !== 10) {
    s--;
    h = Math.imul(h ^ u[s], 0x01000193);
  }
  const len = e - s;
  h ^= len;

  let idx = ((h ^ (h >>> 13)) & mask) * 3;
  let dup = false;
  for (;;) {
    const stored = table[idx];
    if (stored === 0) break;
    if (table[idx + 1] === len && table[idx + 2] === h) {
      const o = stored - 1;
      if (len > 16) {
        if (buf.compare(buf, o, o + len, s, e) === 0) {
          dup = true;
          break;
        }
      } else {
        let k = 0;
        while (k < len && u[s + k] === u[o + k]) k++;
        if (k === len) {
          dup = true;
          break;
        }
      }
    }
    idx = idx + 3 === table.length ? 0 : idx + 3;
  }

  if (!dup) {
    const dest = writePos - len - 1;
    if (dest !== s) {
      if (len > 16) {
        buf.copyWithin(dest, s, e + 1);
      } else {
        for (let k = len; k >= 0; k--) u[dest + k] = u[s + k];
      }
    }
    table[idx] = dest + 1;
    table[idx + 1] = len;
    table[idx + 2] = h;
    writePos = dest;
    count++;
    if (count > limit) {
      // Grow: reinsert every slot by its stored hash.
      const old = table;
      cap <<= 1;
      mask = cap - 1;
      limit = (cap * 7) / 10;
      table = new Int32Array(cap * 3);
      for (let i = 0; i < old.length; i += 3) {
        if (old[i] === 0) continue;
        const oh = old[i + 2];
        let j = ((oh ^ (oh >>> 13)) & mask) * 3;
        while (table[j] !== 0) j = j + 3 === table.length ? 0 : j + 3;
        table[j] = old[i];
        table[j + 1] = old[i + 1];
        table[j + 2] = oh;
      }
    }
  }
  e = s - 1;
}

const outPath = outDir + "/" + name.slice(0, -3) + ".out";
writeFileSync(outPath, buf.subarray(writePos), { mode: 0o644 });
chmodSync(outPath, 0o644);
