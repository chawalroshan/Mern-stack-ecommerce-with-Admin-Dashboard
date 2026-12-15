import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ countDocuments: vi.fn() }));

vi.mock('../models/product.model.js', () => ({
  default: { countDocuments: mocks.countDocuments },
}));

import { getAllProductsCount } from '../controllers/product.controller.js';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

describe('getAllProductsCount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Regression: an empty catalogue answered 500, so a fresh deployment showed
  // "something went wrong" instead of "0 products" on the dashboard.
  it('returns 200 with a zero count when there are no products', async () => {
    mocks.countDocuments.mockResolvedValue(0);
    const response = createResponse();

    await getAllProductsCount({}, response);

    expect(response.status).toHaveBeenCalledWith(200);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      error: false,
      productsCount: 0,
    }));
  });

  it('returns the number of products when the catalogue is populated', async () => {
    mocks.countDocuments.mockResolvedValue(7);
    const response = createResponse();

    await getAllProductsCount({}, response);

    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ productsCount: 7 }));
  });

  it('still reports a database failure as 500', async () => {
    mocks.countDocuments.mockRejectedValue(new Error('connection lost'));
    const response = createResponse();

    await getAllProductsCount({}, response);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });
});
