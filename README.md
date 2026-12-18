# makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/eleanor-alt/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/eleanor-alt/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A bulk IBAN checksum validator for Node.js 22, built for speed. It reads the single test file from the input directory, checks every line as an IBAN — spaces removed, letters upper-cased, length 15–34, two check digits, and the mod-97 checksum equal to 1 — and writes one `CC VALID` or `CC INVALID` answer per line (`XX INVALID` when a line does not start with two ASCII letters).

The whole run is one pass over the input bytes. A 256-entry table maps each byte to its digit or letter value, the first four characters of a line are handled apart so the main loop carries no position checks, and the mod-97 remainder is reduced only when it grows past 10^13, which keeps every intermediate value exact in a JavaScript number. Lines whose answer is decided early are skipped with a native search for the next newline, and answers are written straight into a preallocated buffer — no string building, no BigInt, no regular expressions.

## Run it

```sh
node main.ts
```

It reads `/input/<id>.in` and writes `/output/<id>.out`; set `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` to point it at other directories for local grading.

---

<sub>Entered on [make.fun](https://make.fun/?ref=mfztwn6d&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
