import { Router } from "express";
import { adminLoginController,
     loginUserController,
     googleLoginController,
     logoutController,
     registerUserController,
     removeImageFromClodinary,
     userAvatarController, 
     verifyEmailController,
     updateUserDetails,
     forgotPasswordController,
     verifyForgotPasswordOtp,
     changePasswordController,
     resetPassword,
     refreshToken,
     getAllUsersController,
     userDetails} from "../controllers/user.controller.js";
import auth from "../middlewares/auth.js";
import upload from "../middlewares/multer.js";
import { rateLimit } from "../middlewares/rateLimit.js";

// Credential endpoints are the cheapest thing to brute force, so they get a
// budget. Buckets are per IP + submitted email, so one noisy user behind a
// shared NAT cannot lock out everyone else.
const loginLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 10,
    byEmail: true,
    message: 'Too many login attempts, please try again in a few minutes'
});
const otpLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 15,
    byEmail: true,
    message: 'Too many attempts, please request a new code'
});
const forgotLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    byEmail: true,
    message: 'Too many reset requests, please try again later'
});
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: 'Too many accounts created from this network'
});

const userRouter = Router ()
userRouter.post('/register', registerLimiter, registerUserController)
userRouter.post('/verifyEmail', otpLimiter, verifyEmailController)
userRouter.post('/login', loginLimiter, loginUserController)
userRouter.post('/admin-login', loginLimiter, adminLoginController)
userRouter.post('/google', loginLimiter, googleLoginController)
userRouter.get('/logout',auth, logoutController)
userRouter.put('/user-avatar',auth,upload.array('avatar'), userAvatarController)
userRouter.delete('/deleteImage',auth,removeImageFromClodinary)
userRouter.put('/:id',auth,updateUserDetails)
userRouter.post('/change-password',auth,otpLimiter, changePasswordController)
userRouter.post('/forgot-password',forgotLimiter, forgotPasswordController)
userRouter.post('/verify-forgot-password-otp',otpLimiter, verifyForgotPasswordOtp)
userRouter.post('/reset-password',otpLimiter, resetPassword)
userRouter.put('/refresh-token',refreshToken)
userRouter.get('/user-details',auth,userDetails)
userRouter.get('/all-users',auth,getAllUsersController)



export default userRouter;
