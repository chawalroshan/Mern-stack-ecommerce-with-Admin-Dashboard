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
     resetPassword,
     refreshToken,
     getAllUsersController,
     userDetails} from "../controllers/user.controller.js";
import auth from "../middlewares/auth.js";
import upload from "../middlewares/multer.js";


const userRouter = Router ()
userRouter.post('/register', registerUserController)
userRouter.post('/verifyEmail', verifyEmailController)
userRouter.post('/login', loginUserController)
userRouter.post('/admin-login', adminLoginController)
userRouter.post('/google', googleLoginController)
userRouter.get('/logout',auth, logoutController)
userRouter.put('/user-avatar',auth,upload.array('avatar'), userAvatarController)
userRouter.delete('/deleteImage',auth,removeImageFromClodinary)
userRouter.put('/:id',auth,updateUserDetails)
userRouter.post('/forgot-password',forgotPasswordController)
userRouter.post('/verify-forgot-password-otp',verifyForgotPasswordOtp)
userRouter.post('/reset-password',resetPassword)
userRouter.put('/refresh-token',refreshToken)
userRouter.get('/user-details',auth,userDetails)
userRouter.get('/all-users',auth,getAllUsersController)



export default userRouter;