// The fixtures stay in this browser. Monetary values are always integer cents.
export function compareTrades(saved, reloaded) {
  const sameCount = saved.length === reloaded.length;
  const sameTrades = sameCount && saved.every((trade, index) => {
    const other = reloaded[index];
    return trade.side === other.side && trade.priceCents === other.priceCents;
  });
  return { sameCount, sameTrades };
}

export function reloadExample(changePrice) {
  const saved = [
    { side: 'Buy', priceCents: 10000 },
    { side: 'Sell', priceCents: 11500 },
  ];
  const reloaded = saved.map(trade => ({ ...trade }));
  if (changePrice) reloaded[1].priceCents += 1;
  return { saved, reloaded, ...compareTrades(saved, reloaded) };
}

export function shippingFees(cents) {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError('Enter a whole number of cents at or above zero.');
  }
  return {
    original: cents > 5000 ? 0 : 500,
    fixed: cents >= 5000 ? 0 : 500,
  };
}

export function checkSubtotals() {
  const changed = [];
  let checked = 0;
  let incorrect = 0;
  for (let cents = 0; cents <= 10000; cents += 1) {
    const { original, fixed } = shippingFees(cents);
    if (original !== fixed) changed.push(cents);
    const expected = cents < 5000 ? 500 : 0;
    if (fixed !== expected) incorrect++;
    checked++;
  }
  return { checked, changed, incorrect };
}
