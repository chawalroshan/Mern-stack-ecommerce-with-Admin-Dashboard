import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcryptjs from 'bcryptjs';

const mocks = vi.hoisted(() => ({
  generateAccessToken: vi.fn(),
  generateRefreshToken: vi.fn(),
  findOne: vi.fn(),
  findByIdAndUpdate: vi.fn(),
}));

vi.mock('google-auth-library', () => ({ OAuth2Client: class {} }));
vi.mock('../models/user.model.js', () => ({
  default: { findOne: mocks.findOne, findByIdAndUpdate: mocks.findByIdAndUpdate },
}));
vi.mock('../utils/generateAccessToken.js', () => ({ default: mocks.generateAccessToken }));
vi.mock('../utils/generateRefreshToken.js', () => ({ default: mocks.generateRefreshToken }));

import { adminLoginController } from '../controllers/user.controller.js';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), cookie: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

async function mockUser(role) {
  return {
    _id: 'user-1',
    name: 'Roshan Chawal',
    email: 'chawalroshan@gmail.com',
    role,
    status: 'Active',
    verify_email: true,
    password: await bcryptjs.hash('roshan123', 10),
  };
}

describe('adminLoginController (admin panel is login-only for ADMIN)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.generateAccessToken.mockResolvedValue('access-token');
    mocks.generateRefreshToken.mockResolvedValue('refresh-token');
    mocks.findByIdAndUpdate.mockResolvedValue({});
  });

  it('logs in an ADMIN with valid credentials and returns tokens + role', async () => {
    mocks.findOne.mockResolvedValue(await mockUser('ADMIN'));
    const response = createResponse();

    await adminLoginController({ body: { email: 'chawalroshan@gmail.com', password: 'roshan123' } }, response);

    expect(mocks.generateAccessToken).toHaveBeenCalledWith('user-1');
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: expect.objectContaining({ accessToken: 'access-token', role: 'ADMIN' }),
    }));
  });

  it('rejects a regular USER even with the correct password', async () => {
    mocks.findOne.mockResolvedValue(await mockUser('USER'));
    const response = createResponse();

    await adminLoginController({ body: { email: 'chawalroshan@gmail.com', password: 'roshan123' } }, response);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(mocks.generateAccessToken).not.toHaveBeenCalled();
  });

  it('rejects an ADMIN with a wrong password', async () => {
    mocks.findOne.mockResolvedValue(await mockUser('ADMIN'));
    const response = createResponse();

    await adminLoginController({ body: { email: 'chawalroshan@gmail.com', password: 'wrong' } }, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(mocks.generateAccessToken).not.toHaveBeenCalled();
  });
});
