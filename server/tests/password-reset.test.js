import { beforeEach, describe, expect, it, vi } from 'vitest';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';

const mocks = vi.hoisted(() => ({ findOne: vi.fn(), findById: vi.fn() }));

vi.mock('google-auth-library', () => ({ OAuth2Client: class {} }));
vi.mock('../models/user.model.js', () => ({
  default: { findOne: mocks.findOne, findById: mocks.findById },
}));
vi.mock('../config/sendEmail.js', () => ({ default: vi.fn().mockResolvedValue(undefined) }));

import {
  forgotPasswordController,
  verifyForgotPasswordOtp,
  resetPassword,
  changePasswordController,
} from '../controllers/user.controller.js';

const SECRET = 'test-access-secret';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

function userDoc(overrides = {}) {
  return {
    _id: 'user-1',
    name: 'QA User',
    email: 'qa@example.com',
    password: 'hashed',
    otp: null,
    otpExpires: null,
    otpAttempts: 0,
    refresh_token: 'refresh',
    save: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

const resetTokenFor = (email, overrides = {}) =>
  jwt.sign(
    { id: 'user-1', email, purpose: 'password_reset', ...overrides },
    SECRET,
    { expiresIn: '10m' }
  );

describe('password reset flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SECRET_KEY_ACCESS_TOKEN = SECRET;
    delete process.env.NODE_ENV;
  });

  // Regression: resetPassword used to accept just an email, so anyone could
  // take over any account (including the admin) without ever seeing the OTP.
  it('refuses to reset a password when no proof of OTP verification is sent', async () => {
    const response = createResponse();

    await resetPassword(
      { body: { email: 'qa@example.com', newPassword: 'NewPass123!', confirmPassword: 'NewPass123!' } },
      response
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(mocks.findOne).not.toHaveBeenCalled();
  });

  it('refuses a token issued for a different email', async () => {
    const response = createResponse();

    await resetPassword(
      {
        body: {
          email: 'victim@example.com',
          resetToken: resetTokenFor('attacker@example.com'),
          newPassword: 'NewPass123!',
          confirmPassword: 'NewPass123!',
        },
      },
      response
    );

    expect(response.status).toHaveBeenCalledWith(401);
  });

  it('refuses an access token that is not a password-reset token', async () => {
    const response = createResponse();
    const accessToken = jwt.sign({ id: 'user-1' }, SECRET, { expiresIn: '10m' });

    await resetPassword(
      {
        body: {
          email: 'qa@example.com',
          resetToken: accessToken,
          newPassword: 'NewPass123!',
          confirmPassword: 'NewPass123!',
        },
      },
      response
    );

    expect(response.status).toHaveBeenCalledWith(401);
  });

  it('updates the password when the reset token matches the email', async () => {
    const user = userDoc();
    mocks.findOne.mockResolvedValue(user);
    const response = createResponse();

    await resetPassword(
      {
        body: {
          email: 'qa@example.com',
          resetToken: resetTokenFor('qa@example.com'),
          newPassword: 'NewPass123!',
          confirmPassword: 'NewPass123!',
        },
      },
      response
    );

    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    expect(await bcryptjs.compare('NewPass123!', user.password)).toBe(true);
    expect(user.refresh_token).toBe('');
    expect(user.save).toHaveBeenCalledOnce();
  });

  // Regression: the endpoint answered "Email not available" for unknown
  // addresses, which turned it into a registered-user oracle.
  it('answers the same for unknown emails on forgot-password', async () => {
    mocks.findOne.mockResolvedValue(null);
    const response = createResponse();

    await forgotPasswordController({ body: { email: 'nobody@example.com' } }, response);

    expect(response.status).not.toHaveBeenCalled();
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({
      success: true,
      error: false,
    }));
  });

  it('hands back a reset token after a correct OTP and clears the code', async () => {
    const user = userDoc({ otp: '123456', otpExpires: Date.now() + 60_000 });
    mocks.findOne.mockResolvedValue(user);
    const response = createResponse();

    await verifyForgotPasswordOtp({ body: { email: 'qa@example.com', otp: '123456' } }, response);

    const body = response.json.mock.calls[0][0];
    expect(body.success).toBe(true);

    const decoded = jwt.verify(body.resetToken, SECRET);
    expect(decoded.purpose).toBe('password_reset');
    expect(decoded.email).toBe('qa@example.com');
    expect(user.otp).toBe('');
    expect(user.otpExpires).toBeNull();
  });

  it('counts wrong OTP attempts and locks the code after five misses', async () => {
    const user = userDoc({ otp: '123456', otpExpires: Date.now() + 60_000, otpAttempts: 0 });
    mocks.findOne.mockResolvedValue(user);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = createResponse();
      await verifyForgotPasswordOtp({ body: { email: 'qa@example.com', otp: '000000' } }, response);
      expect(response.status).toHaveBeenCalledWith(400);
    }

    expect(user.otpAttempts).toBe(5);

    const blocked = createResponse();
    await verifyForgotPasswordOtp({ body: { email: 'qa@example.com', otp: '123456' } }, blocked);
    expect(blocked.status).toHaveBeenCalledWith(429);
  });

  it('rejects an expired OTP', async () => {
    mocks.findOne.mockResolvedValue(userDoc({ otp: '123456', otpExpires: Date.now() - 1000 }));
    const response = createResponse();

    await verifyForgotPasswordOtp({ body: { email: 'qa@example.com', otp: '123456' } }, response);

    expect(response.status).toHaveBeenCalledWith(400);
  });
});

describe('authenticated change password', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requires the current password', async () => {
    const user = userDoc({ password: await bcryptjs.hash('OldPass123!', 10) });
    mocks.findById.mockResolvedValue(user);
    const response = createResponse();

    await changePasswordController(
      { userId: 'user-1', body: { currentPassword: 'WrongPass!', newPassword: 'NewPass123!', confirmPassword: 'NewPass123!' } },
      response
    );

    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Current password is incorrect' }));
    expect(user.save).not.toHaveBeenCalled();
  });

  it('updates the password when the current password matches', async () => {
    const user = userDoc({ password: await bcryptjs.hash('OldPass123!', 10) });
    mocks.findById.mockResolvedValue(user);
    const response = createResponse();

    await changePasswordController(
      { userId: 'user-1', body: { currentPassword: 'OldPass123!', newPassword: 'NewPass123!', confirmPassword: 'NewPass123!' } },
      response
    );

    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    expect(await bcryptjs.compare('NewPass123!', user.password)).toBe(true);
  });
});
