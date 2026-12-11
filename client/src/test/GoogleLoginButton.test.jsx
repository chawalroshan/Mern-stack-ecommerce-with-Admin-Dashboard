import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MyContext } from '../App';
import GoogleLoginButton from '../components/GoogleLoginButton';
import { postData } from '../utils/api';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('react-router-dom', async (importOriginal) => ({
  ...await importOriginal(),
  useNavigate: () => navigateMock,
}));
vi.mock('../utils/api', () => ({ postData: vi.fn() }));
vi.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }) => children,
  GoogleLogin: ({ onSuccess }) => (
    <button onClick={() => onSuccess({ credential: 'google-credential' })}>
      Continue with Google
    </button>
  ),
}));

function renderButton(contextOverrides = {}) {
  const context = {
    openAlertBox: vi.fn(),
    setIsLogin: vi.fn().mockResolvedValue(undefined),
    ...contextOverrides,
  };
  render(
    <MyContext.Provider value={context}>
      <GoogleLoginButton />
    </MyContext.Provider>
  );
  return context;
}

describe('GoogleLoginButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it('explains when Google login has not been configured', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
    const context = renderButton();

    await userEvent.click(screen.getByRole('button', { name: 'Login with Google' }));

    expect(context.openAlertBox).toHaveBeenCalledWith(expect.objectContaining({
      type: 'error',
      msg: expect.stringContaining('VITE_GOOGLE_CLIENT_ID'),
    }));
    expect(postData).not.toHaveBeenCalled();
  });

  it('exchanges the credential and starts the existing app session', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id');
    postData.mockResolvedValue({
      success: true,
      message: 'Login successfully',
      data: { accessToken: 'access-token', refreshToken: 'refresh-token' },
      user: { email: 'buyer@example.com' },
    });
    const context = renderButton();

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith('/'));
    expect(postData).toHaveBeenCalledWith('/api/user/google', {
      credential: 'google-credential',
    });
    expect(localStorage.getItem('accessToken')).toBe('access-token');
    expect(localStorage.getItem('refreshToken')).toBe('refresh-token');
    expect(localStorage.getItem('userEmail')).toBe('buyer@example.com');
    expect(context.setIsLogin).toHaveBeenCalledOnce();
  });

  it('shows the server error without saving a partial session', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id');
    postData.mockResolvedValue({ success: false, message: 'Invalid Google credential' });
    const context = renderButton();

    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

    await waitFor(() => expect(context.openAlertBox).toHaveBeenCalledWith({
      type: 'error',
      msg: 'Invalid Google credential',
    }));
    expect(navigateMock).not.toHaveBeenCalled();
    expect(localStorage.getItem('accessToken')).toBeNull();
    expect(context.setIsLogin).not.toHaveBeenCalled();
  });
});
