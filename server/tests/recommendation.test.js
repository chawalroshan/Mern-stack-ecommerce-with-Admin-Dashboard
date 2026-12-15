import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  productFind: vi.fn(),
  interactionFind: vi.fn(),
  orderFind: vi.fn(),
}));

vi.mock('../models/product.model.js', () => ({ default: { find: mocks.productFind } }));
vi.mock('../models/recommendation.model.js', () => ({ default: { find: mocks.interactionFind } }));
vi.mock('../models/order.model.js', () => ({ default: { find: mocks.orderFind, aggregate: vi.fn() } }));

import { getRecommendations } from '../controllers/recommendation.controller.js';

/** A chainable Mongoose query stub that resolves to `value` either way. */
function query(value) {
  const builder = {
    select: vi.fn(() => builder),
    populate: vi.fn(() => builder),
    sort: vi.fn(() => builder),
    limit: vi.fn(() => builder),
    skip: vi.fn(() => builder),
    lean: vi.fn(() => Promise.resolve(value)),
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
  return builder;
}

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

const popular = [
  { _id: 'p1', name: 'Bracelet', price: 1850, rating: 4.4, images: [] },
  { _id: 'p2', name: 'Wireless Earbuds', price: 2799, rating: 4.5, images: [] },
];

describe('recommendation fallback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.interactionFind.mockReturnValue(query([]));
    mocks.orderFind.mockReturnValue(query([]));
    mocks.productFind.mockImplementation((filter = {}) => {
      // The popular-products query is the only one filtered on stock.
      if (filter.countInStock) return query(popular);
      return query([]);
    });
  });

  // Regression: the queries filtered on `status: 'active'` and `stock`, neither
  // of which exists on the product schema, so every recommendation request came
  // back empty and the shelf was permanently dead.
  it('asks for in-stock products, not for a non-existent status field', async () => {
    const response = createResponse();

    await getRecommendations({ userId: 'u1', query: { limit: '10', type: 'hybrid' } }, response);

    const filters = mocks.productFind.mock.calls.map(([filter]) => filter);
    expect(filters.some((filter) => filter.countInStock?.$gt === 0)).toBe(true);
    expect(filters.some((filter) => 'status' in filter)).toBe(false);
  });

  it('fills the shelf with popular products when the shopper has no history', async () => {
    const response = createResponse();

    await getRecommendations({ userId: 'u1', query: { limit: '10', type: 'hybrid' } }, response);

    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      count: 2,
    }));

    const body = response.json.mock.calls[0][0];
    expect(body.recommendations.map((item) => item.name)).toEqual(['Bracelet', 'Wireless Earbuds']);
  });

  it('does not crash when an interaction points at a deleted product', async () => {
    mocks.interactionFind.mockReturnValue(query([{ productId: null }]));
    const response = createResponse();

    await getRecommendations({ userId: 'u1', query: { limit: '10', type: 'hybrid' } }, response);

    expect(response.status).not.toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
});
