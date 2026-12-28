import { checkSubtotals, reloadExample, shippingFees } from './examples.js';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dollars = cents => money.format(cents / 100);

function showTrades(panel, value) {
  const { saved, reloaded, sameCount, sameTrades } = reloadExample(value === 'changed');
  const rows = panel.querySelectorAll('tbody tr');
  rows.forEach((row, index) => {
    const oldPrice = saved[index].priceCents;
    const newPrice = reloaded[index].priceCents;
    row.cells[1].textContent = dollars(oldPrice);
    row.cells[2].textContent = dollars(newPrice);
    row.classList.toggle('mismatch', oldPrice !== newPrice);
  });
  panel.querySelector('[data-count]').textContent = sameCount
    ? 'Count matches · ' + saved.length + ' trades'
    : 'Count changed';
  const record = panel.querySelector('[data-record]');
  record.textContent = sameTrades ? 'Both trades match' : 'Sell price differs by 1¢';
  record.classList.toggle('warn', !sameTrades);
}

function showShipping(panel, value) {
  const { original, fixed } = shippingFees(Number(value));
  panel.querySelector('[data-original]').textContent = dollars(original);
  panel.querySelector('[data-fixed]').textContent = dollars(fixed);
  const result = panel.querySelector('[data-shipping]');
  result.textContent = original !== fixed
    ? 'The fix saves $5 at exactly $50.'
    : 'Both versions charge ' + dollars(fixed) + ' for shipping.';
}

const panel = document.querySelector('[data-demo]');
const render = panel.dataset.demo === 'trades' ? showTrades : showShipping;
const choices = panel.querySelector('fieldset');
choices.addEventListener('change', event => render(panel, event.target.value));
function refresh() {
  render(panel, choices.querySelector(':checked').value);
}
refresh();
window.addEventListener('pageshow', refresh);
panel.hidden = false;

panel.querySelector('[data-run]')?.addEventListener('click', () => {
  const result = checkSubtotals();
  const message = result.changed.length === 1
    ? 'Only ' + dollars(result.changed[0]) + ' changed.'
    : result.changed.length + ' subtotals changed.';
  panel.querySelector('[data-results]').textContent =
    result.checked.toLocaleString('en-US') + ' subtotals checked. ' + message + ' ' +
    (result.incorrect === 0 ? 'Every new fee matches the rule.' : result.incorrect + ' incorrect fees.');
});
