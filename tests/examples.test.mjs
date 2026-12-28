import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSubtotals, compareTrades, reloadExample, shippingFees } from '../assets/examples.js';

test('same count with one price changed fails the record comparison', () => {
  const { saved, reloaded, sameCount, sameTrades } = reloadExample(true);
  assert.equal(sameCount, true);
  assert.equal(sameTrades, false);
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[0], reloaded[0]);
  assert.deepEqual(saved[1], { side: 'Sell', priceCents: 11500 });
  assert.deepEqual(reloaded[1], { side: 'Sell', priceCents: 11501 });
});

test('a clean reload is equal and independent of the altered fixture', () => {
  const earlier = reloadExample(true);
  const clean = reloadExample(false);
  assert.deepEqual(clean.saved, clean.reloaded);
  assert.notStrictEqual(clean.saved[0], clean.reloaded[0]);
  assert.deepEqual(earlier.saved, clean.saved);
  assert.equal(clean.sameCount, true);
  assert.equal(clean.sameTrades, true);
});

test('a missing, reordered or relabeled trade is detected', () => {
  const { saved } = reloadExample(false);
  assert.deepEqual(compareTrades(saved, saved.slice(1)), { sameCount: false, sameTrades: false });
  assert.equal(compareTrades(saved, saved.toReversed()).sameTrades, false);
  const changed = [{ ...saved[0], side: 'Sell' }, saved[1]];
  assert.deepEqual(compareTrades(saved, changed), { sameCount: true, sameTrades: false });
});

test('one cent below, exactly at and one cent above free shipping', () => {
  assert.deepEqual(shippingFees(4999), { original: 500, fixed: 500 });
  assert.deepEqual(shippingFees(5000), { original: 500, fixed: 0 });
  assert.deepEqual(shippingFees(5001), { original: 0, fixed: 0 });
});

test('all 10,001 subtotals follow the rule and only the $50 order changes', () => {
  for (let cents = 0; cents <= 10000; cents += 1) {
    const fee = shippingFees(cents);
    assert.equal(fee.fixed, cents < 5000 ? 500 : 0, 'Wrong fee at ' + cents + ' cents');
    assert.equal(fee.original !== fee.fixed, cents === 5000);
  }
  assert.deepEqual(checkSubtotals(), { checked: 10001, changed: [5000], incorrect: 0 });
});

test('fees reject fractions, strings, negative or nonfinite cents', () => {
  for (const amount of [-1, 0.1, '5000', NaN, Infinity, 2 ** 53]) {
    assert.throws(() => shippingFees(amount), RangeError);
  }
});
