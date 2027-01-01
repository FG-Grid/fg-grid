(() => {
  const lower = v => String(v).toLocaleLowerCase();

  function predicate(value, sign) {
    const text = lower(value), list = Array.isArray(value) ? new Set(value.map(lower)) : null;
    const regex = sign === 'regex' ? new RegExp(text) : null;
    switch (sign) {
      case 'in': return list ? v => !list.size || list.has(lower(v)) : v => lower(v) === text;
      case '=': return list ? v => !list.size || list.has(lower(v)) : v => lower(v).includes(text);
      case '!=': return v => !lower(v).includes(text);
      case '==': return v => lower(v) === text;
      case '!==': return v => lower(v) !== text;
      case '>': return v => v > text;
      case '<': return v => v < text;
      case 'a_': return v => lower(v).startsWith(text);
      case '_a': return v => lower(v).endsWith(text);
      case 'regex': return v => regex.test(lower(v));
      case 'empty': return v => v == null || v === '';
      case '!empty': return v => v != null && v !== '';
      case '+': return v => v >= 0;
      case '-': return v => v < 0;
      default: throw new Error('Unsupported filter: ' + sign);
    }
  }

  const compare = (a, b, type) => {
    if (type === 'string') return String(a ?? '').localeCompare(String(b ?? ''));
    if (type === 'boolean') return Number(a === true) - Number(b === true);
    if (a == null || b == null) return a == null ? (b == null ? 0 : -1) : 1;
    const x = Number(a), y = Number(b);
    if (Number.isNaN(x) || Number.isNaN(y)) return Number.isNaN(x) ? (Number.isNaN(y) ? 0 : -1) : 1;
    return x === y ? 0 : x < y ? -1 : 1;
  };

  function typedOrder(length) {
    const order = new Uint32Array(length);
    for (let i = 0; i < length; i++) order[i] = i;
    return order;
  }

  // Posting index for dictionary-encoded fields: one uint32 slot per row.
  function buildIndex(col) {
    const offsets = new Uint32Array(col.dictionary.length + 1);
    for (let i = 0; i < col.values.length; i++) offsets[col.values[i] + 1]++;
    for (let i = 1; i < offsets.length; i++) offsets[i] += offsets[i - 1];
    const cursor = offsets.slice(), postings = new Uint32Array(col.values.length);
    for (let i = 0; i < col.values.length; i++) postings[cursor[col.values[i]]++] = i;
    return { offsets, postings };
  }

  function sortSlots(order, column, dir, storage, getValue, scratch, postings) {
    const col = storage.columns.get(column.index), desc = dir === 'DESC', mul = desc ? -1 : 1;
    if (!column.getter && col?.dictionary) {
      const values = col.values, dictionary = col.dictionary;
      const codes = typedOrder(dictionary.length);
      codes.sort((a,b) => mul * compare(dictionary[a], dictionary[b], column.type));
      // Equal comparison keys must retain stable input order.
      const rank = new Uint32Array(codes.length);
      let unique = 0;
      for (let i = 0; i < codes.length; i++) {
        if (i && compare(dictionary[codes[i-1]], dictionary[codes[i]], column.type) !== 0) unique++;
        rank[codes[i]] = unique;
      }
      if (postings && unique + 1 === codes.length) {
        let write = 0;
        for (const code of codes) {
          const part = postings.postings.subarray(postings.offsets[code], postings.offsets[code+1]);
          order.set(part, write); write += part.length;
        }
        return;
      }
      const counts = new Uint32Array(unique+1);
      for (let i = 0; i < order.length; i++) counts[rank[values[order[i]]]]++;
      let total = 0;
      for (let i = 0; i < counts.length; i++) { const count = counts[i]; counts[i] = total; total += count; }
      for (let i = 0; i < order.length; i++) { const slot = order[i]; scratch[counts[rank[values[slot]]]++] = slot; }
      order.set(scratch.subarray(0, order.length));
      return;
    }
    if (!column.getter && col && !col.nulls && ['number','currency'].includes(column.type) &&
      (col.values instanceof Uint8Array || col.values instanceof Uint16Array || col.values instanceof Uint32Array || col.values instanceof Int32Array)) {
      let src = order, dst = scratch;
      const keys = col.values, signed = keys instanceof Int32Array ? 0x80000000 : 0, invert = desc ? 0xffffffff : 0;
      const counts = new Uint32Array(256);
      for (let shift = 0; shift < 32; shift += 8) {
        counts.fill(0);
        for (let i = 0; i < order.length; i++) counts[((keys[src[i]] ^ signed ^ invert) >>> shift) & 255]++;
        let total = 0;
        for (let i = 0; i < 256; i++) { const count = counts[i]; counts[i] = total; total += count; }
        for (let i = 0; i < order.length; i++) { const slot = src[i]; dst[counts[((keys[slot] ^ signed ^ invert) >>> shift) & 255]++] = slot; }
        [src,dst] = [dst,src];
      }
      return;
    }
    order.sort((a,b) => mul * compare(getValue(column,a), getValue(column,b), column.type));
  }

  function filterSlots(order, filters, storage, getValue) {
    let count = order.length;
    for (const { column, value, sign } of filters) {
      const test = predicate(value, sign), col = storage.columns.get(column.index);
      let write = 0;
      if (!column.getter && col?.dictionary) {
        const mask = Uint8Array.from(col.dictionary, v => Number(test(v))), values = col.values;
        for (let i = 0; i < count; i++) { const slot = order[i]; if (mask[values[slot]]) order[write++] = slot; }
      } else if (!column.getter && col && !col.nulls && ['>','<','+','-'].includes(sign)) {
        const n = Number(value), values = col.values;
        for (let i = 0; i < count; i++) { const slot = order[i], v = values[slot];
          if (sign === '>' ? v > n : sign === '<' ? v < n : sign === '+' ? v >= 0 : v < 0) order[write++] = slot;
        }
      } else for (let i = 0; i < count; i++) { const slot = order[i]; if (test(getValue(column,slot))) order[write++] = slot; }
      count = write;
    }
    return order.subarray(0,count);
  }

  Fancy.ColumnarQuery = { predicate, compare, typedOrder, buildIndex, sortSlots, filterSlots };
})();
