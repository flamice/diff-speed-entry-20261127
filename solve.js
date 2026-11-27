// Split on LF while retaining whether the final line has a terminator.
function split(text) {
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function sameLine(a, ai, aEnd, b, bi, bEnd) {
  return a[ai] === b[bi] && (ai === aEnd) === (bi === bEnd);
}

function findChanges(a, b, start, n, m, aEnd, bEnd) {
  if (n === 0 || m === 0) return [[start, start, n, m]];

  // Give every distinct terminated line an ID. Unterminated lines
  // cannot match inside the middle because an equal pair was trimmed.
  const ids = new Map();
  const old = new Int32Array(n + 1);
  const fresh = new Int32Array(m + 1);
  for (let i = 0; i < n; i++) {
    const line = a[start + i];
    if (start + i === aEnd) {
      old[i] = -1;
      continue;
    }
    let id = ids.get(line);
    if (id === undefined) {
      id = ids.size + 1;
      ids.set(line, id);
    }
    old[i] = id;
  }
  let hasMatch = false;
  for (let i = 0; i < m; i++) {
    if (start + i === bEnd) continue;
    const id = ids.get(b[start + i]);
    if (id === undefined) continue;
    fresh[i] = id;
    hasMatch = true;
  }
  if (!hasMatch) return [[start, start, n, m]];
  // Distinct sentinels stop the snake at either boundary.
  old[n] = -2;
  fresh[m] = -3;

  // At depth d, diagonal k = 2*j - d, where j counts deletions.
  // frontier[j + 1] holds the number of old lines consumed.
  // An unreachable position stays negative even after a deletion.
  const frontier = new Int32Array(n + 2).fill(-2);
  frontier[1] = 0;
  const trace = [null];
  const longSnakes = new Map();
  for (let d = 1; d <= n + m; d++) {
    // These bounds exclude only diagonals that require more edits of
    // one kind than there are corresponding lines.
    const lo = Math.max(0, d - m);
    const hi = Math.min(n, d);
    const row = new Uint8Array(hi - lo + 1);
    trace.push(row);
    let left = frontier[lo];
    for (let j = lo, k = 2 * lo - d; j <= hi; j++, k += 2) {
      const above = frontier[j + 1];
      const deletion = left < n ? left + 1 : -1;
      const insertion = above <= m + k ? above : -1;
      left = above;
      const removed = deletion >= insertion ? 1 : 0;
      let x = removed ? deletion : insertion;
      if (x < 0) {
        frontier[j + 1] = -2;
        continue;
      }
      const before = x;
      let y = x - k;
      while (old[x] === fresh[y]) {
        x++;
        y++;
      }
      // Store the edit direction and the number of equal lines it reached.
      const snake = x - before;
      if (snake >= 127) {
        longSnakes.set(d * (n + 1) + j, snake);
        row[j - lo] = 254 + removed;
      } else {
        row[j - lo] = 2 * snake + removed;
      }
      if (x === n && y === m) return backtrack(trace, longSnakes, d, j, n, m, start);
      frontier[j + 1] = x;
    }
  }
}

function backtrack(trace, longSnakes, d, j, n, m, start) {
  const changes = [];
  let x = n + start;
  let y = m + start;
  let change;
  for (; d > 0; d--) {
    const entry = trace[d][j - Math.max(0, d - m)];
    const snake = entry < 254 ? entry >> 1 : longSnakes.get(d * (n + 1) + j);
    const removed = entry & 1;
    x -= snake + removed;
    y -= snake + 1 - removed;
    j -= removed;
    if (change === undefined || snake !== 0) {
      change = [x, y, 0, 0];
      changes.push(change);
    }
    change[0] = x;
    change[1] = y;
    change[removed ? 2 : 3]++;
  }
  return changes.reverse();
}

function header(n, m, hunks, deleted, inserted) {
  return `makefun-diff/1 old=${n} new=${m} hunks=${hunks} deleted=${deleted} inserted=${inserted}\n`;
}

export function run(input) {
  if (input === null || typeof input !== 'object' ||
      typeof input.old !== 'string' || typeof input.new !== 'string') {
    throw new TypeError('makefun-diff: the input is { old, new }, two strings');
  }
  const a = split(input.old);
  const n = a.length;
  if (input.old === input.new) return header(n, n, 0, 0, 0);

  const b = split(input.new);
  const m = b.length;
  const aEnd = input.old.endsWith('\n') ? -1 : n - 1;
  const bEnd = input.new.endsWith('\n') ? -1 : m - 1;
  let prefix = 0;
  while (prefix < n && prefix < m && sameLine(a, prefix, aEnd, b, prefix, bEnd)) prefix++;
  let oldStop = n;
  let newStop = m;
  while (oldStop > prefix && newStop > prefix &&
         sameLine(a, oldStop - 1, aEnd, b, newStop - 1, bEnd)) {
    oldStop--;
    newStop--;
  }

  const changes = findChanges(a, b, prefix, oldStop - prefix, newStop - prefix, aEnd, bEnd);
  const output = [''];
  let hunks = 0;
  let deleted = 0;
  let inserted = 0;
  for (let first = 0; first < changes.length;) {
    let last = first;
    while (last + 1 < changes.length && changes[last + 1][0] - changes[last][0] - changes[last][2] <= 6) last++;
    const [o, p] = changes[first];
    const [tailOld, tailNew, tailDeleted, tailInserted] = changes[last];
    const before = Math.min(3, o);
    const after = Math.min(3, n - tailOld - tailDeleted);
    let at = o - before;
    const end = tailOld + tailDeleted + after;
    output.push(`@ ${at + 1} ${end - at} ${p - before + 1} ${tailNew + tailInserted + after - p + before}\n`);
    hunks++;
    for (; first <= last; first++) {
      const [oldStart, newStart, dels, ins] = changes[first];
      for (; at < oldStart; at++) output.push('=' + a[at] + (at === aEnd ? '\n%\n' : '\n'));
      for (; at < oldStart + dels; at++) output.push('-' + a[at] + (at === aEnd ? '\n%\n' : '\n'));
      for (let i = newStart; i < newStart + ins; i++) output.push('+' + b[i] + (i === bEnd ? '\n%\n' : '\n'));
      deleted += dels;
      inserted += ins;
    }
    for (; at < end; at++) output.push('=' + a[at] + (at === aEnd ? '\n%\n' : '\n'));
  }
  output[0] = header(n, m, hunks, deleted, inserted);
  return output.join('');
}
