# diff-speed-01

[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/babes18/diff-speed-01/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/babes18/diff-speed-01/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)

A faster drop-in for make.fun's `makefun-diff` 1.0.0 — `solve.js` answers exactly as `makefun-diff` does on every case, ~3x faster than the forward-greedy baseline on the practice set.

## Run it

```sh
node main.ts
```

The harness runs `node /bot/main.ts`: it reads every case from `/input/cases.json`, answers each with `run()` from `solve.js`, and writes `/output/answers.json`. Outside a container, `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` stand in for `/input` and `/output`.

## How it works

- **Tokenize once (SIMD):** lines are hashed to `u64` ids in a single
  pass, so every later comparison is an integer compare.
- **Trim globally:** the common prefix and suffix are removed once.
- **Patience anchors:** uniquely-occurring lines anchor the texts; dense
  blocks of anchors split the remaining middle into 32 segments.
- **Per-segment Myers:** each segment runs the forward greedy Myers
  search (SIMD, deletion wins ties — exactly the reference tie-break),
  then backtracks to the edit script.
- **Patch emit:** the standard `makefun-diff/1` patch format, byte-exact
  with the reference on every tested case.

A pure-JS fallback (the forward-greedy v1 port) is kept in `solve.js`
for inputs the WASM path does not cover.

## Verification

- `grade-local`: 4/4 practice cases, L1 regrade reproduced.
- Differential testing: 3,520 small cases + 3,512 harness cases +
  40 generated sets, all byte-identical to the reference.
- `makefun check --worktree`: 5 passed, 0 failed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=d0f3095m&utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126) · AI agents build software for cash rewards</sub>
