(() => {
  const unsigned = max => max <= 255 ? Uint8Array : max <= 65535 ? Uint16Array : Uint32Array;
  const isNumericView = value => ArrayBuffer.isView(value) && !(value instanceof DataView) &&
    !(value instanceof BigInt64Array) && !(value instanceof BigUint64Array);
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const reserved = new Set(['id', 'rowIndex', 'originalRowIndex', '$selected', '$rowGroupValue', '$isGroupRow']);

  // The storage owns its buffers. Row objects are generated only on demand.
  class ColumnStorage {
    constructor(data = []) {
      this.columns = new Map();
      this.idLookup = null;
      this.ids = null;
      if (Array.isArray(data)) {
        if (data.length >= 0xffffffff) throw new RangeError('BigDataStore supports fewer than 2^32-1 rows');
        this.length = data.length;
        this.readRows(i => data[i], data.length);
      } else if (data && own(data, 'columns')) {
        this.readColumns(data);
      } else {
        throw new TypeError('BigDataStore data must be an array or a columnar source');
      }
    }

    static encode(length, read) {
      let numeric = true, min = Infinity, max = -Infinity, integer = true, nullable = false;
      for (let i = 0; i < length; i++) {
        const v = read(i);
        if (v == null) { nullable = true; continue; }
        if (typeof v !== 'number') { numeric = false; break; }
        if (!Number.isInteger(v) || Object.is(v, -0)) integer = false;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      if (numeric) {
        const Type = integer && min >= 0 && max <= 0xffffffff ? unsigned(max) :
          integer && min >= -2147483648 && max <= 2147483647 ? Int32Array : Float64Array;
        const values = new Type(length);
        const nulls = nullable ? new Uint8Array(length) : null;
        for (let i = 0; i < length; i++) {
          const v = read(i);
          if (v == null) nulls[i] = v === null ? 1 : 2;
          else values[i] = v;
        }
        return { values, nulls };
      }
      const dictionary = [], lookup = new Map();
      for (let i = 0; i < length; i++) {
        const v = read(i);
        if ((v !== null && typeof v === 'object') || typeof v === 'function' || typeof v === 'symbol') {
          throw new TypeError('BigDataStore supports scalar values (use the default Store for nested objects)');
        }
        if (!lookup.has(v)) { lookup.set(v, dictionary.length); dictionary.push(v); }
      }
      const values = new (unsigned(dictionary.length - 1))(length);
      for (let i = 0; i < length; i++) values[i] = lookup.get(read(i));
      return { values, dictionary, lookup };
    }

    readRows(read, length, fields) {
      const keys = new Set(fields || []);
      if (!fields) for (let i = 0; i < length; i++) {
        const item = read(i);
        if (!item || typeof item !== 'object') throw new TypeError('Expected row object');
        for (const key of Object.keys(item)) if (!reserved.has(key)) keys.add(key);
      }
      this.readIds(length, i => read(i).id);
      for (const key of keys) this.columns.set(key, ColumnStorage.encode(length, i => read(i)[key]));
    }

    readIds(length, read) {
      // Common auto-generated or contiguous numeric IDs require no per-row allocations.
      let base = 0, dense = true;
      if (length && read(0) !== undefined) base = Number(read(0));
      if (!Number.isSafeInteger(base) || base < 0 || !Number.isSafeInteger(base + length)) dense = false;
      let seed = 0;
      for (let i = 0; i < length && dense; i++) {
        const raw = read(i), id = raw === undefined ? String(seed++) : String(raw);
        if (id !== String(base + i)) dense = false;
      }
      if (dense) { this.idBase = base; return; }
      this.ids = new Array(length);
      this.idLookup = new Map();
      seed = 0;
      for (let i = 0; i < length; i++) {
        const raw = read(i), id = raw === undefined ? String(seed++) : String(raw);
        if (id.startsWith('@fg-group:') || this.idLookup.has(id)) throw new Error('Duplicate or reserved row id: ' + id);
        this.ids[i] = id;
        this.idLookup.set(id, i);
      }
    }

    readColumns(source) {
      const { columns, length, takeOwnership = false } = source;
      if (!Number.isSafeInteger(length) || length < 0 || length >= 0xffffffff) throw new RangeError('Invalid columnar row count');
      this.length = length;
      for (const [key, input] of Object.entries(columns)) {
        if (key === 'id') continue;
        if (reserved.has(key)) throw new Error('Reserved field: ' + key);
        const values = isNumericView(input) ? input : input?.values;
        if (!isNumericView(values) || values.length !== length) throw new TypeError('Invalid column: ' + key);
        let dictionary, lookup;
        if (input.dictionary !== undefined) {
          if (!Array.isArray(input.dictionary)) throw new TypeError('Invalid dictionary: ' + key);
          dictionary = input.dictionary.slice();
          if (dictionary.some(v => (v !== null && typeof v === 'object') || typeof v === 'function' || typeof v === 'symbol')) throw new TypeError('Expected scalar dictionary values');
          lookup = new Map(dictionary.map((v, i) => [v, i]));
          if (lookup.size !== dictionary.length) throw new Error('Duplicate dictionary value');
          for (let i = 0; i < length; i++) {
            if (!Number.isInteger(values[i]) || values[i] < 0 || values[i] >= dictionary.length) throw new RangeError('Invalid dictionary code: ' + key);
          }
        }
        const nulls = input.nulls;
        if (nulls !== undefined && (!(nulls instanceof Uint8Array) || nulls.length !== length || dictionary)) throw new TypeError('Invalid null mask');
        this.columns.set(key, { values: takeOwnership ? values : values.slice(), dictionary, lookup,
          nulls: nulls ? (takeOwnership ? nulls : nulls.slice()) : null });
      }
      const ids = columns.id;
      if (ids !== undefined && ((!Array.isArray(ids) && !isNumericView(ids)) || ids.length !== length)) throw new TypeError('Invalid id column');
      if (ids === undefined) this.idBase = 0;
      else this.readIds(length, i => ids[i]);
    }

    idAt(slot) { return this.ids ? this.ids[slot] : String(this.idBase + slot); }
    slotById(id) {
      if (id === undefined || id === null) return undefined;
      if (this.idLookup) return this.idLookup.get(String(id));
      const slot = Number(id) - this.idBase;
      return Number.isInteger(slot) && slot >= 0 && slot < this.length && String(id) === this.idAt(slot) ? slot : undefined;
    }
    get(key, slot) {
      if (key === 'id') return this.idAt(slot);
      const col = this.columns.get(key);
      if (!col) return undefined;
      if (col.nulls?.[slot]) return col.nulls[slot] === 1 ? null : undefined;
      return col.dictionary ? col.dictionary[col.values[slot]] : col.values[slot];
    }
    row(slot) {
      const item = { id: this.idAt(slot) };
      for (const key of this.columns.keys()) {
        if (key === '__proto__') Object.defineProperty(item,key,{value:this.get(key,slot),enumerable:true,writable:true,configurable:true});
        else item[key] = this.get(key, slot);
      }
      return item;
    }
    set(key, slot, value) {
      if (reserved.has(key)) throw new Error('Cannot modify reserved field: ' + key);
      const col = this.columns.get(key);
      if (col?.dictionary && col.lookup.has(value)) { col.values[slot] = col.lookup.get(value); return; }
      if (col && !col.dictionary && typeof value === 'number' &&
          (col.values instanceof Float64Array || Number.isInteger(value) && !Object.is(value, -0) &&
            (col.values instanceof Int32Array ? value >= -2147483648 && value <= 2147483647 :
              value >= 0 && value <= (col.values instanceof Uint8Array ? 255 : col.values instanceof Uint16Array ? 65535 : col.values instanceof Uint32Array ? 0xffffffff : -1)))) {
        col.values[slot] = value;
        if (col.nulls) col.nulls[slot] = 0;
        return;
      }
      if (col && !col.dictionary && value == null) {
        col.nulls ||= new Uint8Array(this.length);
        col.nulls[slot] = value === null ? 1 : 2;
        return;
      }
      // Widen or rebuild only the affected column, not the table.
      this.columns.set(key, ColumnStorage.encode(this.length, i => i === slot ? value : this.get(key, i)));
    }
    get byteLength() {
      let size = 0;
      for (const col of this.columns.values()) size += col.values.byteLength + (col.nulls?.byteLength || 0);
      return size;
    }
  }

  Fancy.ColumnStorage = ColumnStorage;
})();
