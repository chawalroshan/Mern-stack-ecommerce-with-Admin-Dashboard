import Button from '@mui/material/Button'
import React, { useContext, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { RiLoginCircleLine } from "react-icons/ri"
import { FaRegUser } from "react-icons/fa6"
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa"
import CircularProgress from '@mui/material/CircularProgress';
import { MyContext } from '../../context/MyContext'
import { postData } from '../../utils/api'


const ResetPassword = () => {
  const [isPasswordShow, setIsPasswordShow] = useState(false)
  const [isPasswordShow2, setIsPasswordShow2] = useState(false)
  const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

  const [formFields, setFormFields] = useState({
    email: '',
    
})

  const context = useContext(MyContext);

    const navigate = useNavigate();

    const onChangeInput = (e) => {
        const { name, value } = e.target;
        setFormFields({
            ...formFields,
            [name]: value
        });
    };


    const handleSubmit = (e) => {
        e.preventDefault();
    
        if (newPassword !== confirmPassword) {
            context.openAlertBox({ type: 'error', msg: "Passwords do not match!" });
            return;
        }
    
        const userEmail = localStorage.getItem('userEmail');
        const resetToken = localStorage.getItem('resetToken');
    
        if (!userEmail) {
            context.openAlertBox({ type: 'error', msg: "User email not found!" });
            return;
        }

        if (!resetToken) {
            context.openAlertBox({ type: 'error', msg: "Your reset link expired. Please request a new code." });
            navigate('/login');
            return;
        }
    setLoading(true);

        postData("/api/user/reset-password", {
            email: userEmail,
            resetToken: resetToken,
            newPassword: newPassword,
            confirmPassword: confirmPassword
        }).then((res) => {
            if (res?.error === false) {
                localStorage.removeItem("userEmail");
                localStorage.removeItem("actionType");
                localStorage.removeItem("resetToken");
                context.openAlertBox({ type: 'success', msg: res.message || "Password reset successfully!" });
                navigate("/login");
            } else {
                context.openAlertBox({ type: 'error', msg: res.message || "Something went wrong!" });
            }
        }).catch((err) => {
            console.error("Reset Password Error:", err);
            context.openAlertBox({ type: 'error', msg: "Something went wrong!" });
        });
    };

  return (
    <section className='bg-white w-full h-full fixed top-0 left-0'>
 
      <header className='w-full fixed top-0 left-0 px-6 py-4 flex items-center justify-between z-50 bg-white shadow'>
        <Link to='/'>
          <img src='/logo.svg' className='h-[52px] w-auto max-w-[220px] object-contain' alt='Logo' />
        </Link>
        <div className='flex items-center gap-3'>
          <NavLink to='/login'>
            <Button className='rounded-full !text-[rgba(0,0,0,0.8)] !px-5 flex gap-1'>
              Login <RiLoginCircleLine className='text-[18px]' />
            </Button>
          </NavLink>
          <NavLink to='/signup'>
          <Button className='rounded-full !text-[rgba(0,0,0,0.8)] !px-5 flex gap-1'>
            Sign Up <FaRegUser className='text-[15px]' />
          </Button>
          </NavLink>
        </div>
      </header>

      <img
        src='https://static.vecteezy.com/system/resources/previews/001/838/299/non_2x/abstract-silver-metallic-join-lines-on-white-background-geometric-triangle-gradient-shape-pattern-luxury-style-vector.jpg'
        className='w-full fixed top-0 left-0 opacity-10 object-cover'
        alt='background'
      />

      <div className="loginBox card w-[90%] md:w-[45%] mx-auto mt-32 p-8 rounded-lg shadow relative z-50 bg-white">
        <div className='text-center mb-4'>
          <img
            src='https://img.freepik.com/free-photo/shopping-cart-ecommerce-shop-online-store-cartoon-website-icon-sign-symbol-illustration-3d-rendering_56104-1273.jpg'
            className='mx-auto w-[150px] h-[100px]'
            alt='shopping-cart'
          />
        </div>

        <h1 className='text-center text-[35px] font-bold'>
          Welcome Back! <br />
          <span className='font-bold text-[#0088de] text-[25px] line-clamp-2'>
            You can Reset your password From Here
          </span>
        </h1>


        <form className='w-full mt-6 space-y-4 relative' onSubmit={handleSubmit}>

        <div className='relative'>
            <label className='block text-[14px] font-medium mb-1'>New Password</label>
            <input
              type={isPasswordShow ? 'text' : 'password'}
              value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
              className='w-full border border-[rgba(0,0,0,0.1)] rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2'
            />
            <Button
              onClick={() => setIsPasswordShow(!isPasswordShow)}
              className='!absolute top-[35px] right-[10px] z-10 !rounded-full !min-w-[35px] !p-0'
            >
              {isPasswordShow ? (
                <FaRegEyeSlash className='text-[rgba(0,0,0,0.8)] w-[20px] h-[18px] ' />
              ) : (
                <FaRegEye className='text-[rgba(0,0,0,0.8)] w-[20px] h-[18px]' />
              )}
            </Button>
          </div>

          <div className='relative'>
            <label className='block text-[14px] font-medium mb-1'> Confirm Password</label>
            <input
              type={isPasswordShow2 ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className='w-full border border-[rgba(0,0,0,0.1)] rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2'
            />
            <Button
              onClick={() => setIsPasswordShow2(!isPasswordShow2)}
              className='!absolute top-[35px] right-[10px] z-10 !rounded-full !min-w-[35px] !p-0'
            >
              {isPasswordShow2 ? (
                <FaRegEyeSlash className='text-[rgba(0,0,0,0.8)] w-[20px] h-[18px] ' />
              ) : (
                <FaRegEye className='text-[rgba(0,0,0,0.8)] w-[20px] h-[18px]' />
              )}
            </Button>
          </div>

          {/* <Button className='btn-blue w-full btn-lg !font-bold'>Reset password</Button> */}

          <Button 
                                type='submit' 
                                className='btn-blue w-full btn-lg !font-bold'
                                disabled={loading} 
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Reset password'} 
                            </Button>
        </form>
      </div>
    </section>
  )
}

export default ResetPassword
