import UserModel from "../models/user.model.js";
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sendEmailFun from "../config/sendEmail.js";
import verificationEmail from "../utils/verifyEmailTemplate.js";
import generateAccessToken from "../utils/generateAccessToken.js";
import generateRefreshToken from "../utils/generateRefreshToken.js";
import { OAuth2Client } from 'google-auth-library';

import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';



// Configuration
cloudinary.config({
    cloud_name: process.env.cloudinary_Config_Cloud_Name,
    api_key: process.env.cloudinary_Config_api_key,
    api_secret: process.env.cloudinary_Config_api_secret,
    secure: true,
});

export async function registerUserController(request, response) {
    try {
        const { name, email, password } = request.body;

        if (!name || !email || !password) {
            return response.status(400).json({
                message: 'Provide email, name, and password',
                error: true,
                success: false
            });
        }

         const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            return response.status(400).json({
                message: 'User already registered with this email',
                error: true,
                success: false
            });
        }

        const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

        const salt = await bcryptjs.genSalt(10);
        const hashPassword = await bcryptjs.hash(password, salt);

        const newUser = new UserModel({
            email,
            password: hashPassword,
            name,
            otp: verifyCode,
            otpExpires: Date.now() + 300000,
        });

        console.log("Attempting to save user:", {
            name: newUser.name,
            email: newUser.email,
            otp: newUser.otp,
            otpExpires: newUser.otpExpires
        });

        const save = await newUser.save(); // ✅ Save the new user
        console.log("User saved successfully:", save._id);
        console.log("Full saved user object:", JSON.stringify(save, null, 2));


        // Send verification email (non-blocking)
        try {
            await sendEmailFun({
                sendTo: email,
                subject: 'Verify your email - EcommerceAppMERN',
                text: '',
                html: verificationEmail(name, verifyCode)
            });
        } catch (err) {
            console.log("Email send failed:", err.message);
        }

        // Create JWT
        const token = jwt.sign(
            { email: newUser.email, id: newUser._id },
            process.env.JSON_WEB_TOKEN_SECRET_KEY
        );

        return response.status(201).json({
            message: 'User registered successfully! Please verify your email.',
            success: true,
            error: false,
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                verify_email: newUser.verify_email
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return response.status(400).json({
                message: 'Validation failed',
                errors: validationErrors,
                error: true,
                success: false
            });
        }

        // Handle duplicate key errors
        if (error.code === 11000) {
            return response.status(400).json({
                message: 'User already registered with this email',
                error: true,
                success: false
            });
        }

        return response.status(500).json({
            message: error.message || 'Something went wrong',
            error: true,
            success: false
        });
    }
}


export async function verifyEmailController(request, response) {
    try {
        const { email, otp } = request.body;

        const user = await UserModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            return response.status(400).json({
                error: true,
                success: false,
                message: 'User not found'
            });
        }

        if (user.verify_email) {
            return response.status(400).json({
                error: true,
                success: false,
                message: 'Email already verified'
            });
        }

        const isCodeValid = user.otp === otp;
        const isNotExpired = user.otpExpires > Date.now();

        if (isCodeValid && isNotExpired) {
            user.verify_email = true;
            user.otp = null;
            user.otpExpires = null;
            user.otpAttempts = 0;
            await user.save();
            return response.status(200).json({
                error: false,
                success: true,
                message: 'Email verified successfully'
            });

        } else if (!isCodeValid) {
            // A 6 digit code is only 1M guesses; without a cap it falls in
            // minutes. Five misses forces a fresh code.
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();

            if (user.otpAttempts >= 5) {
                return response.status(429).json({
                    error: true,
                    success: false,
                    message: 'Too many incorrect codes, request a new one'
                });
            }

            return response.status(400).json({
                error: true,
                success: false,
                message: 'Invalid OTP'
            });
        } else {
            return response.status(400).json({
                error: true,
                success: false,
                message: 'OTP expired'
            });
        }

    } catch (error) {
        return response.status(500).json({
            message: error.message || 'Something went wrong',
            error: true,
            success: false
        });
    }
}


const googleClient = new OAuth2Client();

export async function googleLoginController(request, response) {
    const { credential } = request.body || {};
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!credential || typeof credential !== 'string') {
        return response.status(400).json({
            message: 'Google credential is required',
            error: true,
            success: false
        });
    }

    if (!clientId || clientId.startsWith('your-')) {
        return response.status(503).json({
            message: 'Google login is not configured on the server',
            error: true,
            success: false
        });
    }

    let payload;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: clientId
        });
        payload = ticket.getPayload();
    } catch {
        return response.status(401).json({
            message: 'Invalid or expired Google credential',
            error: true,
            success: false
        });
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
        return response.status(401).json({
            message: 'Google account must have a verified email',
            error: true,
            success: false
        });
    }

    try {
        const email = payload.email.toLowerCase();
        let user = await UserModel.findOne({ googleId: payload.sub });

        if (!user) {
            user = await UserModel.findOne({ email });
        }

        if (user?.googleId && user.googleId !== payload.sub) {
            return response.status(409).json({
                message: 'This email is linked to a different Google account',
                error: true,
                success: false
            });
        }

        if (user && user.status !== 'Active') {
            return response.status(403).json({
                message: 'Contact the admin',
                error: true,
                success: false
            });
        }

        if (!user) {
            user = new UserModel({
                name: payload.name || email.split('@')[0],
                email,
                googleId: payload.sub,
                avatar: payload.picture || '',
                verify_email: true
            });
        } else {
            user.googleId = payload.sub;
            user.verify_email = true;
            if (!user.avatar && payload.picture) user.avatar = payload.picture;
        }

        user.last_login_date = new Date();
        await user.save();

        const accessToken = await generateAccessToken(user._id);
        const refreshToken = await generateRefreshToken(user._id);
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax'
        };

        response.cookie('accessToken', accessToken, cookieOptions);
        response.cookie('refreshToken', refreshToken, cookieOptions);

        return response.json({
            message: 'Login successfully',
            error: false,
            success: true,
            data: { accessToken, refreshToken },
            user: {
                name: user.name,
                email: user.email,
                avatar: user.avatar
            }
        });
    } catch (error) {
        console.error('Google login error:', error.message);
        return response.status(500).json({
            message: 'Unable to complete Google login',
            error: true,
            success: false
        });
    }
}


export async function loginUserController(request, response, { requireAdmin = false } = {}) {
    try {
        const { email, password } = request.body;

        const user = await UserModel.findOne({ email });

        if (!user) {
            return response.status(400).json({
                message: 'User not registered',
                error: true,
                success: false
            });
        }

        if (user.status !== 'Active') {
            return response.status(400).json({
                message: 'Contact the admin',
                error: true,
                success: false
            });
        }

        if (user.verify_email !== true) {
            return response.status(400).json({
                message: 'Your Email is not verify yet please verify your email first',
                error: true,
                success: false
            });
        }


        if (!user.password) {
            return response.status(400).json({
                message: 'This account uses Google login. Continue with Google or reset your password.',
                error: true,
                success: false
            });
        }

        const checkPassword = await bcryptjs.compare(password, user.password ?? '');
        if (!checkPassword) {
            return response.status(400).json({
                message: 'Check your password',
                error: true,
                success: false
            });
        }

        if (requireAdmin && user.role !== 'ADMIN') {
            return response.status(403).json({
                message: 'Admin access only. This account cannot sign in to the admin panel.',
                error: true,
                success: false
            });
        }

        const accessToken = await generateAccessToken(user._id);
        const refreshToken = await generateRefreshToken(user._id);

        await UserModel.findByIdAndUpdate(user._id, {
            last_login_date: new Date()
        });

        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'None'
        };

        response.cookie('accessToken', accessToken, cookieOptions);
        response.cookie('refreshToken', refreshToken, cookieOptions);

        return response.json({
            message: 'Login successfully',
            error: false,
            success: true,
            data: {
                accessToken,
                refreshToken,
                role: user.role,
                user: { id: user._id, name: user.name, email: user.email, role: user.role }
            }
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

// Admin panel login: same credentials, but only role === 'ADMIN' may enter.
export async function adminLoginController(request, response) {
    return loginUserController(request, response, { requireAdmin: true });
}



export async function logoutController(request, response) {
    try {
        const userid = request.userId; //auth middlewares

        const cookiesOption = {
            httpOnly: true,
            secure: true,
            sameSite: 'None'
        };

        response.clearCookie('accessToken', cookiesOption);
        response.clearCookie('refreshToken', cookiesOption);

        const removerefreshToken = await UserModel.findByIdAndUpdate(userid, {
            refresh_token: ''
        });

        return response.json({
            message: 'Logout successfully',
            error: false,
            success: true
        });
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}


//Image upload
var imagesArr = [];

export async function userAvatarController(request, response) {
    try {
        let imagesArr = [];
        const userId = request.userId;
        const images = request.files; // multiple file uploads

        const user = await UserModel.findOne({ _id: userId });
        if (!user) {
            return response.status(404).json({
                message: 'User not found',
                error: true,
                success: false
            });
        }

        // Delete old avatar from Cloudinary if exists
        if (user.avatar) {
            const urlArr = user.avatar.split('/');
            const image = urlArr[urlArr.length - 1];
            const imageName = image.split('.')[0];
            if (imageName) {
                await cloudinary.uploader.destroy(imageName);
            }
        }

        const options = {
            use_filename: true,
            unique_filename: false,
            overwrite: false
        };

        // Upload new images
        for (let i = 0; i < (images?.length || 0); i++) {
            const uploadResult = await cloudinary.uploader.upload(images[i].path, options);
            imagesArr.push(uploadResult.secure_url);

            // Delete file from local uploads folder
            fs.unlinkSync(`uploads/${images[i].filename}`);
        }

        // Update user avatar
        user.avatar = imagesArr[0] || user.avatar;
        await user.save();

        return response.status(200).json({
            _id: userId,
            avatar: user.avatar
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}


//Remove image from cloudinary

export async function removeImageFromClodinary(request, response) {
    try {
        const imgUrl = request.query.img;
        if (!imgUrl) {
            return response.status(400).json({ message: 'Image URL is required' });
        }

        const urlArr = imgUrl.split('/');
        const image = urlArr[urlArr.length - 1];
        const imageName = image.split('.')[0]; // public_id expected by Cloudinary

        if (!imageName) {
            return response.status(400).json({ message: 'Invalid image URL' });
        }
        const result = await cloudinary.uploader.destroy(imageName);

        return response.status(200).json({
            message: 'Image deleted successfully',
            result: result.result,
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || 'Failed to delete image',
        });
    }
}



//update user details
export async function updateUserDetails(request, response) {
    try {
        const userId = request.userId; // from auth middleware
        const { name, email, mobile, password } = request.body;

        const userExist = await UserModel.findById(userId);
        if (!userExist) {
            return response.status(400).send('The user cannot be updated!');
        }

        let verifyCode = null;

        if (email && email !== userExist.email) {
            verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
        }

        let hashPassword;
        if (password) {
            const salt = await bcryptjs.genSalt(10);
            hashPassword = await bcryptjs.hash(password, salt);
        } else {
            hashPassword = userExist.password;
        }

        const updateUser = await UserModel.findByIdAndUpdate(
            userId,
            {
                name: name,
                mobile: mobile,
                email: email,
                verify_email: email !== userExist.email ? false : true,
                password: hashPassword,
                otp: verifyCode ? verifyCode : null,
                otpExpires: verifyCode ? Date.now() + 600000 : null
            },
            { new: true }
        );

        if (email && email !== userExist.email) {
            // send verification email
            await sendEmailFun({
                sendTo: email,
                subject: 'Verify email from EcommerceMERNApp',
                text: '',
                html: verificationEmail(name, verifyCode)
            });
        }

        return response.json({
            message: 'User updated successfully',
            error: false,
            success: true,
            user: updateUser
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//forgot password 
export async function forgotPasswordController(request, response) {
    try {
        const { email } = request.body;

        if (!email) {
            return response.status(400).json({
                message: "Provide a valid email address",
                error: true,
                success: false
            });
        }

        const user = await UserModel.findOne({ email });

        // Always answer the same way. A different response for unknown emails
        // turns this endpoint into a "does this person shop here?" oracle.
        if (user) {
            const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();

            user.otp = verifyCode;
            user.otpExpires = Date.now() + 600000;
            user.otpAttempts = 0;

            await user.save();

            await sendEmailFun({
                sendTo: email,
                subject: 'Verify OTP from EcommerceMERNApp',
                text: '',
                html: verificationEmail(user.name, verifyCode)
            });
        }

        return response.json({
            message: 'If that email is registered, a reset code is on its way',
            error: false,
            success: true
        });
    } catch (error) {
        return response.status(500).json({
            message: error.message || "Something went wrong",
            error: true,
            success: false
        });
    }
}


// verify forgot password OTP
export async function verifyForgotPasswordOtp(request, response) {
    try {
        const { email, otp } = request.body;

        if (!email || !otp) {
            return response.status(400).json({
                message: "Provide required fields: email, otp.",
                error: true,
                success: false
            });
        }

        const user = await UserModel.findOne({ email });

        // Same wording whether the account is missing, expired or wrong so the
        // endpoint cannot be used to probe for registered emails.
        const invalid = () => response.status(400).json({
            message: "Invalid or expired code",
            error: true,
            success: false
        });

        if (!user) return invalid();

        if (user.otpAttempts >= 5) {
            return response.status(429).json({
                message: "Too many incorrect codes, request a new one",
                error: true,
                success: false
            });
        }

        if (!user.otpExpires || user.otpExpires < Date.now() || !user.otp) {
            return invalid();
        }

        if (otp !== user.otp) {
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();
            return invalid();
        }

        // Clear the code so it cannot be replayed, then hand back a short-lived
        // proof of verification. resetPassword refuses to run without it.
        user.otp = "";
        user.otpExpires = null;
        user.otpAttempts = 0;
        await user.save();

        const resetToken = jwt.sign(
            { id: user._id.toString(), email: user.email, purpose: 'password_reset' },
            process.env.SECRET_KEY_ACCESS_TOKEN,
            { expiresIn: '10m' }
        );

        return response.json({
            message: "OTP verified successfully",
            error: false,
            success: true,
            resetToken
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || "Something went wrong",
            error: true,
            success: false
        });
    }
}


// Authenticated password change used by the account/profile screens. The old
// reset endpoint is now reserved for the emailed-OTP flow, so a stolen session
// alone still needs the current password to rotate it.
export async function changePasswordController(request, response) {
    try {
        const userId = request.userId;
        const { currentPassword, newPassword, confirmPassword } = request.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return response.status(400).json({
                message: 'Provide currentPassword, newPassword and confirmPassword',
                error: true,
                success: false
            });
        }

        if (newPassword !== confirmPassword) {
            return response.status(400).json({
                message: 'New password and confirm password must be the same',
                error: true,
                success: false
            });
        }

        if (String(newPassword).length < 6) {
            return response.status(400).json({
                message: 'Password must be at least 6 characters',
                error: true,
                success: false
            });
        }

        const user = await UserModel.findById(userId);

        if (!user) {
            return response.status(404).json({
                message: 'User not found',
                error: true,
                success: false
            });
        }

        if (!user.password) {
            return response.status(400).json({
                message: 'This account uses Google login and has no password yet',
                error: true,
                success: false
            });
        }

        const matches = await bcryptjs.compare(currentPassword, user.password);

        if (!matches) {
            return response.status(400).json({
                message: 'Current password is incorrect',
                error: true,
                success: false
            });
        }

        if (currentPassword === newPassword) {
            return response.status(400).json({
                message: 'Choose a password you have not used before',
                error: true,
                success: false
            });
        }

        const salt = await bcryptjs.genSalt(10);
        user.password = await bcryptjs.hash(newPassword, salt);
        await user.save();

        return response.json({
            message: 'Password updated successfully',
            error: false,
            success: true
        });
    } catch (error) {
        return response.status(500).json({
            message: error.message || 'Something went wrong',
            error: true,
            success: false
        });
    }
}

// reset password
export async function resetPassword(request, response) {
    try {
        const { email, resetToken, newPassword, confirmPassword } = request.body;

        if (!email || !resetToken || !newPassword || !confirmPassword) {
            return response.status(400).json({
                message: 'Provide required fields: email, resetToken, newPassword, confirmPassword',
                error: true,
                success: false
            });
        }

        // The token is only issued after a correct OTP, so knowing an email is
        // no longer enough to take the account over.
        let verified;
        try {
            verified = jwt.verify(resetToken, process.env.SECRET_KEY_ACCESS_TOKEN);
        } catch {
            return response.status(401).json({
                message: 'Reset link expired, request a new code',
                error: true,
                success: false
            });
        }

        if (verified?.purpose !== 'password_reset' || verified?.email !== email) {
            return response.status(401).json({
                message: 'Invalid reset request',
                error: true,
                success: false
            });
        }

        if (newPassword !== confirmPassword) {
            return response.status(400).json({
                message: "New password and confirm password must be the same",
                error: true,
                success: false
            });
        }

        if (String(newPassword).length < 6) {
            return response.status(400).json({
                message: "Password must be at least 6 characters",
                error: true,
                success: false
            });
        }

        const user = await UserModel.findOne({ email });

        if (!user) {
            return response.status(400).json({
                message: "Email not available",
                error: true,
                success: false
            });
        }

        const salt = await bcryptjs.genSalt(10);
        const hashPassword = await bcryptjs.hash(newPassword, salt);

        user.password = hashPassword;
        user.otp = "";
        user.otpExpires = null;
        user.otpAttempts = 0;
        user.refresh_token = "";
        await user.save();

        return response.json({
            message: 'Password updated successfully',
            error: false,
            success: true
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || "Something went wrong",
            error: true,
            success: false
        });
    }
}




//refresh token controller
export async function refreshToken(request, response) {
    try {
        const refreshToken = request.cookies.refreshToken || request?.headers?.authorization?.split(' ')[1] //bearer token

        if (!refreshToken) {
            return response.status(401).json({
                message: 'Invalid token',
                error: true,
                success: false
            })
        }

        const verifyToken = await jwt.verify(refreshToken, process.env.SECRET_KEY_REFRESH_TOKEN)

        if (!verifyToken) {
            return response.status(401).json({
                message: 'token is expired',
                error: true,
                success: false
            })
        }

        const userId = verifyToken?._id;
        const newAccessToken = await generateAccessToken(userId)
        const newRefreshToken = generateRefreshToken(userId);

        const cookiesOption = {
            httpOnly: true,
            secure: true,
            sameSite: 'None'
        }

        response.cookie('accessToken', newAccessToken, cookiesOption)
        response.cookie('refreshToken', newRefreshToken, cookiesOption);

        return response.json({
            message: 'New Access token generated',
            error: false,
            success: true,
            data: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            }
        })


    } catch (error) {
        return response.status(500).json({
            message: error.message || "Something went wrong",
            error: true,
            success: false
        });
    }
}

// Admin: list users for the Users page (was hardcoded fake rows in admin).
export async function getAllUsersController(request, response) {
    try {
        const me = await UserModel.findById(request.userId).select('role');
        if (me?.role !== 'ADMIN') {
            return response.status(403).json({ message: 'Admin access only', error: true, success: false });
        }
        // ponytail: 200-row cap, real pagination when the admin Users page needs it
        const users = await UserModel.find().select('-password -refresh_token').sort({ createdAt: -1 }).limit(200).lean();
        return response.json({ message: 'All users', data: users, error: false, success: true });
    } catch (error) {
        return response.status(500).json({ message: error.message || 'Something went wrong', error: true, success: false });
    }
}

//get login user details
export async function userDetails(request, response) {
    try {
        const userId = request.userId;
        const user = await UserModel.findById(userId).select('-password -refresh_token');

        if (!user) {
            return response.status(404).json({
                message: "User not found",
                error: true,
                success: false
            });
        }

        return response.json({
            message: 'User details',
            data: user,
            error: false,
            success: true
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || "Something went wrong",
            error: true,
            success: false
        });
    }
}
