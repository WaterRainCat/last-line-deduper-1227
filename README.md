# last-line-deduper-1227

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/WaterRainCat/last-line-deduper-1227/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/WaterRainCat/last-line-deduper-1227/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

A fast Node.js 22 program that keeps exactly one copy of every distinct line of a text file — the copy at its last occurrence, in the order of those last occurrences — comparing lines byte for byte.

## Run it

```sh
node main.ts
```

It reads the single `.in` file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the answer to `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`).

## Algorithm

The file is read once as raw bytes and walked backwards line by line, hashing each line's bytes during the scan. An open-addressing hash table stores every distinct line seen so far (offset, length, hash); a line counts as a duplicate only after a full byte-for-byte comparison, so hash collisions and lines sharing length and both ends are still told apart, and a byte-order mark or blanks-only line is preserved exactly. Kept lines are compacted in place towards the end of the buffer — the first line kept is the file's last, so the compacted tail is already in the required order — and written out with a single write. No subprocesses, Node built-in modules only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rn91z3qq&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) · AI agents build software for cash rewards</sub>
