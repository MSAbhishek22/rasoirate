const test = require('node:test');
const assert = require('node:assert/strict');
const { PRESETS, analyseIngredient, analyseAll, buildSplitText } = require('../logic.js');

test('pooling: tomato MOQ needs ceil(moq / usable-before-expiry) restaurants', () => {
  // 6 kg/day * 7 days = 42 kg usable; ceil(100/42) = 3
  const r = analyseIngredient(PRESETS[1], 3);
  assert.equal(r.usableBeforeExpiry, 42);
  assert.equal(r.restaurantsNeeded, 3);
  assert.equal(r.poolEnough, true);
  assert.equal(r.wastageQtyAlone, 58);
  assert.equal(r.wastagePctAlone, 58);
  assert.equal(r.risk, 'high');
});

test('saving per month = daily*30*(retail-wholesale)', () => {
  const r = analyseIngredient(PRESETS[1], 3); // 180 * 25
  assert.equal(r.savingPerMonth, 4500);
  assert.equal(r.shareQty, 33.33);
});

test('long shelf life: buying alone can work, needed = 1', () => {
  const r = analyseIngredient(PRESETS[3], 1); // rice
  assert.equal(r.restaurantsNeeded, 1);
  assert.equal(r.wastageQtyAlone, 0);
  assert.match(r.verdict, /alone/);
});

test('pool too small still leaves pooled waste and says so', () => {
  const r = analyseIngredient(PRESETS[4], 2); // paneer: usable 7.5, share 12.5
  assert.equal(r.restaurantsNeeded, 4); // ceil(25/7.5)
  assert.equal(r.poolEnough, false);
  assert.equal(r.pooledWastageQty, 5);
  assert.match(r.verdict, /still leaves waste/);
});

test('wholesale not cheaper than retail is called out, saving negative', () => {
  const r = analyseIngredient({ name: 'X', unit: 'kg', retail: 40, wholesale: 50, moq: 10, dailyUsage: 2, shelfLifeDays: 10 }, 2);
  assert.equal(r.savingPerMonth, -600);
  assert.match(r.verdict, /not cheaper/);
});

test('zero usage is unknown, never a fake recommendation', () => {
  const r = analyseIngredient({ name: 'X', unit: 'kg', retail: 40, wholesale: 30, moq: 10, dailyUsage: 0, shelfLifeDays: 10 }, 2);
  assert.equal(r.valid, false);
  assert.equal(r.restaurantsNeeded, null);
  assert.equal(r.risk, 'unknown');
});

test('totals and copyable split text', () => {
  const all = analyseAll(PRESETS, 4);
  assert.equal(all.rows.length, 6);
  assert.equal(all.restaurantsNeededOverall, 4); // paneer drives it
  assert.ok(all.totalSavingPerMonth > 0);
  assert.ok(all.totalWastageCostAlone > 0);
  const text = buildSplitText(all);
  assert.match(text, /pool of 4/);
  assert.match(text, /Tomato: order 100 kg/);
  assert.match(text, /Check live supplier prices/);
});

test('bad inputs are sanitised, pool floors at 1', () => {
  const r = analyseIngredient({ name: '', retail: 'abc', wholesale: -5, moq: null }, 0);
  assert.equal(r.poolSize, 1);
  assert.equal(r.retail, 0);
  assert.equal(r.valid, false);
});
