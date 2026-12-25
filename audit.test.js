const test = require('node:test');
const assert = require('node:assert/strict');
const {parseCSV, audit} = require('./audit');
const check = rows => audit('SKU,Name,Regular price,Sale price\n' + rows);
test('quoted delimiters, escapes and line breaks', () =>
  assert.deepEqual(parseCSV('\uFEFF"a,b","x""y\r\nz"'), [['a,b','x"y\nz']]));
test('broken quotes', () => assert.throws(() => parseCSV('"a'), /Unclosed/));
test('missing fields', () => assert.throws(() => audit('Name,SKU'), /Missing/));
test('ambiguous headers', () => assert.throws(() => audit('SKU,sku'), /Duplicate/));
test('case-insensitive duplicate', () =>
  assert.equal(check('AA,Bag,1,\n aa ,Hat,2,').issues[0].reason,'Duplicate of record 2'));
test('counts distinct flagged records', () => {
  const result = check(',,-1,NaN');
  assert.equal(result.flagged,1);
  assert.equal(result.issues.length,4);
});
test('valid zero sale and blank line', () =>
  assert.deepEqual(check('\na,Bag,0.01,0'), {total:1,flagged:0,issues:[]}));
test('equal prices', () => assert.equal(check('x,Bag,9,9.00').flagged,1));
test('short row', () => assert.match(check('x,Bag').issues[0].reason,/Column/));
