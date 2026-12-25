'use strict';

// Keep quoted newlines inside their record. Reject ambiguous quote boundaries.
function parseCSV(source) {
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  source = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (source[i + 1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === ',' || ch === '\n') {
      row.push(field);
      field = '';
      closed = false;
      if (ch === '\n') { rows.push(row); row = []; }
    } else if (closed || (ch === '"' && field)) {
      throw Error('Unexpected character near record ' + (rows.length + 1));
    } else if (ch === '"') quoted = true;
    else field += ch;
  }
  if (quoted) throw Error('Unclosed quoted field');
  if (field || row.length || closed) rows.push([...row, field]);
  return rows;
}

function audit(source) {
  const [header = [], ...rows] = parseCSV(source);
  const keys = header.map(k => k.trim().toLowerCase());
  if (new Set(keys).size !== keys.length) throw Error('Duplicate column heading');
  for (const key of ['sku', 'name', 'regular price']) {
    if (!keys.includes(key)) throw Error('Missing column — ' + key);
  }
  const issues = [], seen = new Map();
  const money = /^\d+(?:\.\d{1,2})?$/;
  let total = 0;
  rows.forEach((row, i) => {
    if (row.length === 1 && !row[0].trim()) return;
    total++;
    const record = i + 2;
    const get = key => (row[keys.indexOf(key)] || '').trim();
    const sku = get('sku');
    const flag = reason => issues.push({record, sku, reason});
    if (row.length !== keys.length) return flag('Column count differs from header');
    if (!get('name')) flag('Missing product name');
    const id = sku.toLowerCase();
    if (!id) flag('Missing SKU');
    else if (seen.has(id)) flag('Duplicate of record ' + seen.get(id));
    else seen.set(id, record);
    const regular = get('regular price'), sale = get('sale price');
    if (!money.test(regular)) flag('Invalid regular price');
    if (sale && !money.test(sale)) flag('Invalid sale price');
    else if (sale && money.test(regular)) {
      const cents = value => BigInt(value.split('.')[0]) * 100n +
        BigInt((value.split('.')[1] || '').padEnd(2, '0'));
      if (cents(sale) >= cents(regular)) flag('Sale price must be below regular price');
    }
  });
  return {total, flagged: new Set(issues.map(issue => issue.record)).size, issues};
}

if (typeof module !== 'undefined') module.exports = {parseCSV, audit};
