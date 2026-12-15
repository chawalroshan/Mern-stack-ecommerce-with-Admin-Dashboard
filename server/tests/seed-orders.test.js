import { describe, expect, it } from 'vitest';
import { applyCataloguePrices } from '../scripts/seedOrders.js';

// Regression: demo orders captured while testing checkout kept the pre-seed
// prices (Rs. 2,00,000 bracelets), so the dashboard reported Rs. 37,77,000 of
// revenue from 18 orders once the catalogue was corrected.
describe('applyCataloguePrices', () => {
  const prices = new Map([
    ['p-bracelet', 1850],
    ['p-earbuds', 2799],
  ]);

  const order = () => ({
    items: [
      { product: 'p-bracelet', price: 200000, quantity: 2 },
      { product: { _id: 'p-earbuds' }, price: 2799, quantity: 1 },
    ],
    shippingCost: 100,
    subtotal: 402799,
    totalAmount: 402899,
  });

  it('reprices every line from the catalogue and recomputes totals', () => {
    const doc = order();

    expect(applyCataloguePrices(doc, prices)).toBe(true);
    expect(doc.items.map((item) => item.price)).toEqual([1850, 2799]);
    expect(doc.subtotal).toBe(6499);
    expect(doc.totalAmount).toBe(6599);
  });

  it('is idempotent, so re-running the seed changes nothing', () => {
    const doc = order();
    applyCataloguePrices(doc, prices);

    expect(applyCataloguePrices(doc, prices)).toBe(false);
  });

  it('leaves a line alone when its product no longer exists', () => {
    const doc = {
      items: [{ product: 'p-deleted', price: 500, quantity: 3 }],
      shippingCost: 0,
      subtotal: 1500,
      totalAmount: 1500,
    };

    expect(applyCataloguePrices(doc, prices)).toBe(false);
    expect(doc.items[0].price).toBe(500);
    expect(doc.totalAmount).toBe(1500);
  });

  it('includes the shipping cost in the total', () => {
    const doc = {
      items: [{ product: 'p-earbuds', price: 1000, quantity: 1 }],
      shippingCost: 99,
      subtotal: 1000,
      totalAmount: 1000,
    };

    applyCataloguePrices(doc, prices);
    expect(doc.subtotal).toBe(2799);
    expect(doc.totalAmount).toBe(2898);
  });
});
