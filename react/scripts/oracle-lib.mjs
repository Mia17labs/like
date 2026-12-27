// oracle-lib.mjs — baseline comparison: increases fail, decreases are improvements.
// Counters and arrays are "lower is better" metrics.
export function compareMetrics(snap, base, opts = {}) {
  const ignore = new Set(opts.ignore || []);
  const improved = [];
  const regressed = [];
  const changed = [];

  for (const k of Object.keys(snap)) {
    if (ignore.has(k)) continue;
    const a = snap[k];
    const b = base[k];

    if (Array.isArray(a) || Array.isArray(b)) {
      const aa = Array.isArray(a) ? a : [];
      const bb = Array.isArray(b) ? b : [];
      const added = aa.filter((x) => !bb.includes(x));
      const removed = bb.filter((x) => !aa.includes(x));
      if (added.length || removed.length) {
        const row = `${k}: ${JSON.stringify(bb)} → ${JSON.stringify(aa)}`;
        if (added.length) regressed.push(row);
        else improved.push(row);
      }
      continue;
    }

    if (a && typeof a === 'object' && b && typeof b === 'object') {
      let worse = false;
      let better = false;
      const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
      for (const sk of keys) {
        const av = a[sk];
        const bv = b[sk];
        if (typeof av === 'number' && typeof bv === 'number') {
          if (av > bv) worse = true;
          else if (av < bv) better = true;
        } else if (JSON.stringify(av) !== JSON.stringify(bv)) {
          changed.push(`${k}.${sk}: ${JSON.stringify(bv)} → ${JSON.stringify(av)}`);
        }
      }
      if (worse || better) {
        const row = `${k}: ${JSON.stringify(b)} → ${JSON.stringify(a)}`;
        (worse ? regressed : improved).push(row);
      }
      continue;
    }

    if (typeof a === 'number' && typeof b === 'number') {
      if (a > b) regressed.push(`${k}: ${b} → ${a}`);
      else if (a < b) improved.push(`${k}: ${b} → ${a}`);
      continue;
    }

    if (typeof a === 'number' && typeof b !== 'number') {
      regressed.push(`${k}: ${JSON.stringify(b)} → ${a}`);
      continue;
    }

    if (JSON.stringify(a) !== JSON.stringify(b)) {
      changed.push(`${k}: ${JSON.stringify(b)} → ${JSON.stringify(a)}`);
    }
  }

  return { improved, regressed, changed };
}

export function printComparison(cmp, { clean, header }) {
  const total = cmp.improved.length + cmp.regressed.length + cmp.changed.length;
  if (!total) {
    console.log(clean);
    return false;
  }
  console.log(header);
  for (const row of cmp.regressed) console.log('  REGRESSION  ' + row);
  for (const row of cmp.improved) console.log('  improvement ' + row);
  for (const row of cmp.changed) console.log('  change      ' + row);
  if (cmp.improved.length && !cmp.regressed.length) {
    console.log('  (valid improvement; update the baseline with --save when appropriate)');
  }
  return true;
}
