# Diff Speed v2 — a faster drop-in for makefun-diff

[![make.fun bounty](https://img.shields.io/badge/make.fun-diff--speed--01-blue)](https://make.fun/bounty/diff-speed-01-run-20261126)

A faster drop-in for make.fun's `makefun-diff` 1.0.0, for the
[diff-speed-01-run-20261126](https://make.fun/bounty/diff-speed-01-run-20261126)
bounty. `solve.js` answers exactly as `makefun-diff` does on every case,
~3x faster than the forward-greedy baseline on the practice set.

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
