import React, { useContext, useState } from 'react';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Button, CircularProgress } from '@mui/material';
import { FcGoogle } from 'react-icons/fc';
import { useNavigate } from 'react-router-dom';
import { MyContext } from '../App';
import { postData } from '../utils/api';

const GoogleLoginButton = ({ text = 'signin_with', label = 'Login with Google' }) => {
  const [isLoading, setIsLoading] = useState(false);
  const context = useContext(MyContext);
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const isConfigured = clientId && !clientId.startsWith('your-');

  const handleSuccess = async ({ credential }) => {
    if (!credential) {
      context.openAlertBox({ type: 'error', msg: 'Google did not return a login credential.' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await postData('/api/user/google', { credential });
      if (!response.success) {
        context.openAlertBox({ type: 'error', msg: response.message || 'Google login failed.' });
        return;
      }

      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      localStorage.setItem('userEmail', response.user.email);
      await context.setIsLogin();
      context.openAlertBox({ type: 'success', msg: response.message });
      navigate('/');
    } catch {
      context.openAlertBox({ type: 'error', msg: 'Google login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConfigured) {
    return (
      <Button
        type="button"
        className="flex gap-3 w-full !bg-[#eeeeee] btn-lg !text-black !font-[600]"
        onClick={() => context.openAlertBox({
          type: 'error',
          msg: 'Google login is not configured. Add VITE_GOOGLE_CLIENT_ID to client/.env.'
        })}
      >
        <FcGoogle className="text-[20px]" />{label}
      </Button>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex justify-center w-full min-h-[40px]" aria-busy={isLoading}>
        {isLoading ? (
          <Button disabled className="flex gap-3 w-full btn-lg">
            <CircularProgress size={20} />Signing in...
          </Button>
        ) : (
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => context.openAlertBox({ type: 'error', msg: 'Google login was cancelled or failed.' })}
            text={text}
            width="320"
          />
        )}
      </div>
    </GoogleOAuthProvider>
  );
};

export default GoogleLoginButton;
