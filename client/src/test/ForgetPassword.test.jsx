import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MyContext } from '../App';
import ForgetPassword from '../Pages/ForgetPassword/Forgetpassword';
import { postData } from '../utils/api';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigateMock,
}));
vi.mock('../utils/api', () => ({ postData: vi.fn() }));

function renderPage() {
  const context = { openAlertBox: vi.fn() };
  render(
    <MyContext.Provider value={context}>
      <MemoryRouter>
        <ForgetPassword />
      </MemoryRouter>
    </MyContext.Provider>
  );
  return context;
}

async function fillPasswords(password = 'NewPass123!') {
  await userEvent.type(screen.getByLabelText('New Password'), password);
  await userEvent.type(screen.getByLabelText('Confirm Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Change Password' }));
}

describe('ForgetPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // Regression: the reset request used to carry only an email, so anyone could
  // overwrite any account's password. The form must forward the token that the
  // OTP step issued.
  it('sends the reset token issued after OTP verification', async () => {
    localStorage.setItem('userEmail', 'qa@example.com');
    localStorage.setItem('resetToken', 'reset-token-123');
    postData.mockResolvedValue({ success: true, error: false, message: 'Password updated successfully' });
    const context = renderPage();

    await fillPasswords();

    await waitFor(() => expect(postData).toHaveBeenCalledWith('/api/user/reset-password', {
      email: 'qa@example.com',
      resetToken: 'reset-token-123',
      newPassword: 'NewPass123!',
      confirmPassword: 'NewPass123!',
    }));
    expect(navigateMock).toHaveBeenCalledWith('/login');
    expect(localStorage.getItem('resetToken')).toBeNull();
    expect(context.openAlertBox).toHaveBeenCalledWith(expect.objectContaining({ type: 'success' }));
  });

  it('blocks the request when the OTP step did not happen', async () => {
    localStorage.setItem('userEmail', 'qa@example.com');
    const context = renderPage();

    await fillPasswords();

    expect(postData).not.toHaveBeenCalled();
    expect(context.openAlertBox).toHaveBeenCalledWith({
      type: 'error',
      msg: expect.stringContaining('reset link expired'),
    });
    expect(navigateMock).toHaveBeenCalledWith('/login');
  });

  it('stops when the passwords do not match', async () => {
    localStorage.setItem('userEmail', 'qa@example.com');
    localStorage.setItem('resetToken', 'reset-token-123');
    const context = renderPage();

    await userEvent.type(screen.getByLabelText('New Password'), 'NewPass123!');
    await userEvent.type(screen.getByLabelText('Confirm Password'), 'Different123!');
    await userEvent.click(screen.getByRole('button', { name: 'Change Password' }));

    expect(postData).not.toHaveBeenCalled();
    expect(context.openAlertBox).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
  });
});
