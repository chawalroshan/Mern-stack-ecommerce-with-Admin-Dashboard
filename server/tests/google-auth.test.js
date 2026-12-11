import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  verifyIdToken: vi.fn(),
  generateAccessToken: vi.fn(),
  generateRefreshToken: vi.fn(),
  findOne: vi.fn(),
  UserModel: vi.fn(),
}));

vi.mock('google-auth-library', () => ({
  OAuth2Client: class {
    verifyIdToken(...args) {
      return mocks.verifyIdToken(...args);
    }
  },
}));
vi.mock('../models/user.model.js', () => ({
  default: Object.assign(mocks.UserModel, { findOne: mocks.findOne }),
}));
vi.mock('../utils/generateAccessToken.js', () => ({
  default: mocks.generateAccessToken,
}));
vi.mock('../utils/generateRefreshToken.js', () => ({
  default: mocks.generateRefreshToken,
}));

import { googleLoginController } from '../controllers/user.controller.js';

const googlePayload = {
  sub: 'google-user-123',
  email: 'buyer@example.com',
  email_verified: true,
  name: 'Test Buyer',
  picture: 'https://example.com/avatar.jpg',
};

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
    cookie: vi.fn(),
  };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

function mockVerifiedToken(payload = googlePayload) {
  mocks.verifyIdToken.mockResolvedValue({ getPayload: () => payload });
}

describe('googleLoginController', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GOOGLE_CLIENT_ID = 'test-client-id';
    process.env.NODE_ENV = 'development';
    mocks.generateAccessToken.mockResolvedValue('access-token');
    mocks.generateRefreshToken.mockResolvedValue('refresh-token');
  });

  it('rejects a missing credential before contacting Google', async () => {
    const response = createResponse();

    await googleLoginController({ body: {} }, response);

    expect(response.status).toHaveBeenCalledWith(400);
    expect(mocks.verifyIdToken).not.toHaveBeenCalled();
  });

  it('rejects an invalid or expired Google credential', async () => {
    const response = createResponse();
    mocks.verifyIdToken.mockRejectedValue(new Error('Invalid token'));

    await googleLoginController({ body: { credential: 'bad-token' } }, response);

    expect(mocks.verifyIdToken).toHaveBeenCalledWith({
      idToken: 'bad-token',
      audience: 'test-client-id',
    });
    expect(response.status).toHaveBeenCalledWith(401);
    expect(mocks.findOne).not.toHaveBeenCalled();
  });

  it('rejects a Google account without a verified email', async () => {
    const response = createResponse();
    mockVerifiedToken({ ...googlePayload, email_verified: false });

    await googleLoginController({ body: { credential: 'valid-token' } }, response);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(mocks.findOne).not.toHaveBeenCalled();
  });

  it('does not issue tokens for an inactive account', async () => {
    const response = createResponse();
    const user = { googleId: googlePayload.sub, status: 'Inactive', save: vi.fn() };
    mockVerifiedToken();
    mocks.findOne.mockResolvedValue(user);

    await googleLoginController({ body: { credential: 'valid-token' } }, response);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(user.save).not.toHaveBeenCalled();
    expect(mocks.generateAccessToken).not.toHaveBeenCalled();
  });

  it('creates a verified user and returns the normal app session', async () => {
    const response = createResponse();
    const user = {
      _id: 'user-1',
      name: googlePayload.name,
      email: googlePayload.email,
      avatar: googlePayload.picture,
      save: vi.fn().mockResolvedValue(true),
    };
    mockVerifiedToken();
    mocks.findOne.mockResolvedValue(null);
    mocks.UserModel.mockImplementation(function() { return user; });

    await googleLoginController({ body: { credential: 'valid-token' } }, response);

    expect(mocks.UserModel).toHaveBeenCalledWith(expect.objectContaining({
      email: googlePayload.email,
      googleId: googlePayload.sub,
      verify_email: true,
    }));
    expect(user.save).toHaveBeenCalledOnce();
    expect(response.cookie).toHaveBeenCalledWith('accessToken', 'access-token', {
      httpOnly: true,
      secure: false,
      sameSite: 'Lax',
    });
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      data: { accessToken: 'access-token', refreshToken: 'refresh-token' },
    }));
  });
});
