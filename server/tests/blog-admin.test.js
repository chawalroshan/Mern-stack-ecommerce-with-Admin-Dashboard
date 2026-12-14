import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findById: vi.fn() }));

vi.mock('../models/blog.model.js', () => ({ default: { findById: mocks.findById } }));

import blogRouter from '../routes/blog.route.js';
import { getBlogByIdAdmin } from '../controllers/blog.controller.js';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

describe('blog admin API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Regression: "/:slug" used to be registered first, so GET /api/blog/admin/all
  // matched the slug route and every admin request returned "Blog not found".
  it('registers admin routes before the public slug route', () => {
    const paths = blogRouter.stack
      .map((layer) => layer.route?.path)
      .filter(Boolean);

    expect(paths).toContain('/admin/all');
    expect(paths).toContain('/admin/:id');
    expect(paths.indexOf('/admin/all')).toBeLessThan(paths.indexOf('/:slug'));
    expect(paths.indexOf('/admin/:id')).toBeLessThan(paths.indexOf('/:slug'));
  });

  it('returns a draft blog by id for the admin editor', async () => {
    const blog = { _id: 'blog-1', title: 'Draft post', status: 'draft' };
    mocks.findById.mockResolvedValue(blog);
    const response = createResponse();

    await getBlogByIdAdmin({ params: { id: 'blog-1' } }, response);

    expect(response.json).toHaveBeenCalledWith({ success: true, error: false, data: blog });
  });

  it('returns 404 when the blog id does not exist', async () => {
    mocks.findById.mockResolvedValue(null);
    const response = createResponse();

    await getBlogByIdAdmin({ params: { id: 'missing' } }, response);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json.mock.calls[0][0].success).toBe(false);
  });
});
