import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findById: vi.fn() }));

vi.mock('../models/user.model.js', () => ({
  default: { findById: mocks.findById },
}));

import auth, { requireAdmin } from '../middlewares/auth.js';
import categoryRouter from '../routes/category.route.js';
import productRouter from '../routes/product.route.js';
import homeSliderRouter from '../routes/homeSlider.route.js';
import orderRouter from '../routes/order.route.js';
import notificationRouter from '../routes/notification.route.js';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

function selectChain(value) {
  const chain = { select: vi.fn().mockResolvedValue(value) };
  return chain;
}

/**
 * True when the route is registered with the shared admin gate. Compares the
 * handler identity, so removing `requireAdmin` from a route fails loudly even
 * if the route still has three layers.
 */
function hasAdminGate(router, method, path) {
  const layer = router.stack.find(
    (entry) => entry.route?.path === path && entry.route.methods[method]
  );

  if (!layer) return false;

  return layer.route.stack.some((handler) => handler.handle === requireAdmin);
}

describe('auth middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SECRET_KEY_ACCESS_TOKEN = 'test-access-secret';
  });

  it('returns 401 (not 500) when no token is supplied', async () => {
    const response = createResponse();
    const next = vi.fn();

    await auth({ headers: {}, cookies: {} }, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  // Regression: invalid tokens used to surface as a 500, which hid the real
  // cause and made clients retry instead of clearing the session.
  it('returns 401 when the token cannot be verified', async () => {
    const response = createResponse();
    const next = vi.fn();

    await auth({ headers: { authorization: 'Bearer not-a-jwt' }, cookies: {} }, response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('requireAdmin middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a logged-in shopper', async () => {
    mocks.findById.mockReturnValue(selectChain({ role: 'USER', status: 'Active' }));
    const response = createResponse();
    const next = vi.fn();

    await requireAdmin({ userId: 'u1' }, response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects an admin account that is no longer active', async () => {
    mocks.findById.mockReturnValue(selectChain({ role: 'ADMIN', status: 'suspended' }));
    const response = createResponse();
    const next = vi.fn();

    await requireAdmin({ userId: 'u1' }, response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects when the account behind the token no longer exists', async () => {
    mocks.findById.mockReturnValue(selectChain(null));
    const response = createResponse();
    const next = vi.fn();

    await requireAdmin({ userId: 'deleted' }, response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows an active admin through', async () => {
    mocks.findById.mockReturnValue(selectChain({ role: 'ADMIN', status: 'Active' }));
    const response = createResponse();
    const next = vi.fn();

    await requireAdmin({ userId: 'admin-1' }, response, next);

    expect(next).toHaveBeenCalledOnce();
  });
});

// Regression: every management route was protected by `auth` alone, so any
// registered shopper could create categories, delete products, rewrite the
// homepage sliders or change other people's order status with their own token.
describe('management routes require an admin role', () => {
  it.each([
    [categoryRouter, 'post', '/create'],
    [categoryRouter, 'put', '/updateCategory/:id'],
    [categoryRouter, 'delete', '/deleteCategory/:id'],
    [categoryRouter, 'post', '/uploadImage'],
    [categoryRouter, 'delete', '/deleteImage'],
  ])('category route %s %s', (router, method, path) => {
    expect(hasAdminGate(router, method, path)).toBe(true);
  });

  it.each([
    [productRouter, 'post', '/create-product'],
    [productRouter, 'post', '/create-product-with-images'],
    [productRouter, 'post', '/uploadImages'],
    [productRouter, 'post', '/deleteMany'],
    [productRouter, 'delete', '/delete/:id'],
    [productRouter, 'delete', '/deleteImage'],
    [productRouter, 'put', '/updateProduct/:id'],
  ])('product route %s %s', (router, method, path) => {
    expect(hasAdminGate(router, method, path)).toBe(true);
  });

  it.each([
    [homeSliderRouter, 'post', '/'],
    [homeSliderRouter, 'put', '/:id'],
    [homeSliderRouter, 'delete', '/:id'],
    [homeSliderRouter, 'get', '/'],
  ])('home slider route %s %s', (router, method, path) => {
    expect(hasAdminGate(router, method, path)).toBe(true);
  });

  it.each([
    [orderRouter, 'get', '/admin-orders'],
    [orderRouter, 'put', '/:id/status'],
    [notificationRouter, 'post', '/create'],
  ])('route %s %s', (router, method, path) => {
    expect(hasAdminGate(router, method, path)).toBe(true);
  });
});

// The same check in reverse: storefront endpoints must stay open so anonymous
// visitors can browse.
describe('public endpoints stay public', () => {
  it.each([
    [categoryRouter, 'get', '/'],
    [productRouter, 'get', '/getAllProducts'],
    [homeSliderRouter, 'get', '/active'],
    [orderRouter, 'get', '/:id'],
  ])('route %s %s has no admin gate', (router, method, path) => {
    expect(hasAdminGate(router, method, path)).toBe(false);
  });
});
