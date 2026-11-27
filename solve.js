// diff-speed-01 v2: exact drop-in for makefun-diff 1.0.0.
// Primary path: AssemblyScript WASM — byte-based (ASCII only); tokenize (SIMD),
// hash-intern, global trim, patience anchors (count-1 lines, LIS) -> dense K=4
// blocks -> 8 segments at eighth-points, forward greedy Myers + backtrack per
// segment, patch emit. JS is encode/call/decode only (input buffers reused).
// Fallback: the pure-JS V-snapshot implementation below (exact, any input).

const WASM_B64 = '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';

let wasm = null;
try {
  const mod = new WebAssembly.Module(Buffer.from(WASM_B64, 'base64'));
  const inst = new WebAssembly.Instance(mod, { env: { abort() { throw new Error('wasm abort'); } } });
  wasm = inst.exports;
} catch (e) { wasm = null; }

const __enc = new TextEncoder();
const __dec = new TextDecoder();

// Grow-only reused input buffers (avoids a fresh ~1 MB WASM alloc per call).
let __oldPtr = 0, __oldCap = 0, __newPtr = 0, __newCap = 0;
function runWasm(input) {
  const oldB = __enc.encode(input.old);
  const newB = __enc.encode(input.new);
  // UTF-8 byte length equals the string length iff every code unit is ASCII.
  // Anything else (non-ASCII, lone surrogates) falls back to the JS path.
  if (oldB.length !== input.old.length || newB.length !== input.new.length) return null;
  const mem = wasm.memory;
  if (oldB.length > __oldCap) { __oldCap = Math.max(oldB.length, 65536); __oldPtr = wasm.alloc(__oldCap); }
  if (newB.length > __newCap) { __newCap = Math.max(newB.length, 65536); __newPtr = wasm.alloc(__newCap); }
  const oldPtr = __oldPtr;
  const newPtr = __newPtr;
  let u8 = new Uint8Array(mem.buffer);
  u8.set(oldB, oldPtr);
  u8.set(newB, newPtr);
  const res = wasm.solve(oldPtr, oldB.length, newPtr, newB.length);
  if (res === -1n) return null;
  const outPtr = Number(res >> 32n);
  const outLen = Number(res & 0xffffffffn);
  u8 = new Uint8Array(mem.buffer);
  return __dec.decode(u8.subarray(outPtr, outPtr + outLen));
}

/** makefun-diff 1.0.0's answer for one case's input. */
export function run(input) {
  if (wasm && typeof input === 'object' && input !== null &&
      typeof input.old === 'string' && typeof input.new === 'string') {
    const out = runWasm(input);
    if (out !== null) return out;
  }
  return runJS(input);
}

const FORMAT = 'makefun-diff/1';
const CONTEXT = 3;

function tokenize(text) {
  const parts = text.split('\n');
  const lines = [];
  const last = parts.length - 1;
  for (let i = 0; i < last; i++) lines.push(parts[i] + '\n');
  if (parts[last] !== '') lines.push(parts[last]);
  return lines;
}

function intern(a, b) {
  const map = new Map();
  const A = new Int32Array(a.length);
  const B = new Int32Array(b.length);
  let next = 0;
  for (let i = 0; i < a.length; i++) {
    let id = map.get(a[i]);
    if (id === undefined) { id = next++; map.set(a[i], id); }
    A[i] = id;
  }
  for (let i = 0; i < b.length; i++) {
    let id = map.get(b[i]);
    if (id === undefined) { id = next++; map.set(b[i], id); }
    B[i] = id;
  }
  return [A, B];
}

// Forward greedy. rows[d] is Int32Array(2d+1), entry = x+1 (0 = undefined),
// x = old lines consumed after the snake on diagonal k (index k+d).
function forward(A, B, n, m) {
  const rows = [];
  let x = 0;
  while (x < n && x < m && A[x] === B[x]) x++;
  const r0 = new Int32Array(1);
  r0[0] = x + 1;
  rows.push(r0);
  if (x >= n && x >= m) return { D: 0, kFinal: 0, rows };
  for (let d = 1; d <= n + m; d++) {
    const row = new Int32Array(2 * d + 1);
    const prev = rows[d - 1];
    for (let k = -d, idx = 0; k <= d; k += 2, idx += 2) {
      let xDel = -1, xIns = -1;
      if (k > -d) { const v = prev[idx - 2]; if (v !== 0) xDel = v - 1; }
      if (k < d) { const v = prev[idx]; if (v !== 0) xIns = v - 1; }
      const canDel = xDel >= 0 && xDel < n;
      const canIns = xIns >= 0 && xIns - (k + 1) < m;
      let xNew = -1;
      if (canDel && (!canIns || xDel + 1 >= xIns)) xNew = xDel + 1;
      else if (canIns) xNew = xIns;
      if (xNew < 0) { row[idx] = 0; continue; }
      let yNew = xNew - k;
      while (xNew < n && yNew < m && A[xNew] === B[yNew]) { xNew++; yNew++; }
      row[idx] = xNew + 1;
      if (xNew >= n && yNew >= m) { rows.push(row); return { D: d, kFinal: k, rows }; }
    }
    rows.push(row);
  }
  throw new Error('diff: the search ended without reaching both ends');
}

// Backtrack from (D, kFinal) at (n, m). Returns runs [{kind,count}] for the middle.
function backtrack(A, B, n, m, fwd) {
  const { D, kFinal, rows } = fwd;
  const ops = []; // reversed: 0 keep, 1 delete, 2 insert (one entry per line)
  let x = n, y = m, k = kFinal;
  for (let d = D; d >= 1; d--) {
    const prev = rows[d - 1];
    const idx = k + d;
    let xDel = -1, xIns = -1;
    if (k > -d) { const v = prev[idx - 2]; if (v !== 0) xDel = v - 1; }
    if (k < d) { const v = prev[idx]; if (v !== 0) xIns = v - 1; }
    const canDel = xDel >= 0 && xDel < n;
    const canIns = xIns >= 0 && xIns - (k + 1) < m;
    let del;
    if (canDel && (!canIns || xDel + 1 >= xIns)) del = true;
    else if (canIns) del = false;
    else throw new Error('diff: backtrack found no valid step');
    // Post-edit point on diagonal k: the snake of depth d starts here.
    let xEdit, yEdit;
    if (del) { xEdit = xDel + 1; yEdit = xEdit - k; }
    else { xEdit = xIns; yEdit = xEdit - k; }
    while (x > xEdit && y > yEdit && A[x - 1] === B[y - 1]) { ops.push(0); x--; y--; }
    if (x !== xEdit || y !== yEdit) throw new Error('diff: backtrack snake missed its edit point');
    if (del) { ops.push(1); x--; k--; }
    else { ops.push(2); y--; k++; }
  }
  while (x > 0 && y > 0 && A[x - 1] === B[y - 1]) { ops.push(0); x--; y--; }
  if (x !== 0 || y !== 0) throw new Error('diff: backtrack did not reach the origin');
  const runs = [];
  for (let i = ops.length - 1; i >= 0; i--) {
    const kind = ops[i] === 0 ? '=' : ops[i] === 1 ? '-' : '+';
    const last = runs[runs.length - 1];
    if (last && last.kind === kind) last.count++;
    else runs.push({ kind, count: 1 });
  }
  return runs;
}

function written(op, line) {
  return line.endsWith('\n') ? op + line : op + line + '\n%\n';
}

// Patch stage, ported exactly from the reference's diffPatch (hunks, CONTEXT=3,
// merge runs <=6 kept lines apart, deletions before insertions, '%' lines).
function buildPatch(a, b, n, m, runs) {
  const changes = [];
  let o = 0, p = 0, deleted = 0, inserted = 0;
  for (const r of runs) {
    if (r.kind === '=') { o += r.count; p += r.count; continue; }
    let c = changes[changes.length - 1];
    if (c === undefined || c.o + c.dels !== o || c.p + c.ins !== p) {
      c = { o, p, dels: 0, ins: 0 };
      changes.push(c);
    }
    if (r.kind === '-') { c.dels += r.count; o += r.count; deleted += r.count; }
    else { c.ins += r.count; p += r.count; inserted += r.count; }
  }
  const hunks = [];
  for (const c of changes) {
    const h = hunks[hunks.length - 1];
    const prev = h === undefined ? undefined : h[h.length - 1];
    if (prev !== undefined && c.o - (prev.o + prev.dels) <= 2 * CONTEXT) h.push(c);
    else hunks.push([c]);
  }
  const out = [FORMAT + ' old=' + n + ' new=' + m + ' hunks=' + hunks.length + ' deleted=' + deleted + ' inserted=' + inserted + '\n'];
  for (const h of hunks) {
    const first = h[0];
    const last = h[h.length - 1];
    const oldStart = Math.max(0, first.o - CONTEXT);
    const newStart = first.p - (first.o - oldStart);
    const after = Math.min(CONTEXT, n - (last.o + last.dels));
    const oldEnd = last.o + last.dels + after;
    const newEnd = last.p + last.ins + after;
    out.push('@ ' + (oldStart + 1) + ' ' + (oldEnd - oldStart) + ' ' + (newStart + 1) + ' ' + (newEnd - newStart) + '\n');
    let at = oldStart;
    for (const c of h) {
      for (; at < c.o; at++) out.push(written('=', a[at]));
      for (let i = 0; i < c.dels; i++) out.push(written('-', a[c.o + i]));
      for (let i = 0; i < c.ins; i++) out.push(written('+', b[c.p + i]));
      at = c.o + c.dels;
    }
    for (; at < oldEnd; at++) out.push(written('=', a[at]));
  }
  return out.join('');
}

/** Pure-JS exact implementation (fallback for non-ASCII / oversized inputs). */
function runJS(input) {
  const a = tokenize(input.old);
  const b = tokenize(input.new);
  const n = a.length;
  const m = b.length;
  let prefix = 0;
  while (prefix < n && prefix < m && a[prefix] === b[prefix]) prefix++;
  let suffix = 0;
  while (suffix < n - prefix && suffix < m - prefix && a[n - 1 - suffix] === b[m - 1 - suffix]) suffix++;
  const [A, B] = intern(a.slice(prefix, n - suffix), b.slice(prefix, m - suffix));
  const fwd = forward(A, B, A.length, B.length);
  const runs = [];
  if (prefix > 0) runs.push({ kind: '=', count: prefix });
  for (const r of backtrack(A, B, A.length, B.length, fwd)) runs.push(r);
  if (suffix > 0) runs.push({ kind: '=', count: suffix });
  return buildPatch(a, b, n, m, runs);
}
