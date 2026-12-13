import Button from '@mui/material/Button'
import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RiLoginCircleLine } from "react-icons/ri"
import { FaMoon, FaRegEye, FaRegEyeSlash, FaSun } from "react-icons/fa"
import CircularProgress from '@mui/material/CircularProgress'
import { MyContext } from '../../context/MyContext'
import { postData } from '../../utils/api'

// Admin is login-only: no sign-up, no Google/Facebook. Accounts are created
// in the DB (npm run seed:admin in server/). Server enforces role === 'ADMIN'.
const Login = () => {
  const [isPasswordShow, setIsPasswordShow] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formFields, setFormFields] = useState({ email: '', password: '' })

  const context = useContext(MyContext)
  const navigate = useNavigate()

  const forgetPassword = () => {
    if (formFields.email === '') {
      context.openAlertBox({ type: 'error', msg: 'Please enter email' })
      return
    }
    localStorage.setItem('userEmail', formFields.email)
    localStorage.setItem('actionType', 'forgot-password')
    postData('/api/user/forgot-password', { email: formFields.email }).then((response) => {
      if (response?.error === false) {
        context.openAlertBox({ type: 'success', msg: response?.message })
        navigate('/verify-account')
      } else {
        context.openAlertBox({ type: 'error', msg: response?.message })
      }
    }).catch(() => context.openAlertBox({ type: 'error', msg: 'Something went wrong' }))
  }

  const onChangeInput = (e) => {
    const { name, value } = e.target
    setFormFields({ ...formFields, [name]: value })
  }

  const validValue = Object.values(formFields).every(el => el)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formFields.email === '') {
      context.openAlertBox({ type: 'error', msg: 'Please add email address' })
      return false
    }
    if (formFields.password === '') {
      context.openAlertBox({ type: 'error', msg: 'Please enter password' })
      return false
    }
    setIsLoading(true)
    postData('/api/user/admin-login', formFields)
      .then((response) => {
        if (response.success && response.data?.accessToken) {
          localStorage.setItem('userEmail', formFields.email)
          localStorage.setItem('accessToken', response.data.accessToken)
          localStorage.setItem('refreshToken', response.data.refreshToken)
          context.setIsLogin(true)
          context.setUserData(response.data.user || null)
          context.openAlertBox({ type: 'success', msg: response.message || 'Welcome back, admin' })
          navigate('/')
        } else {
          context.openAlertBox({ type: 'error', msg: response.message || 'Login failed!' })
        }
      })
      .catch(() => context.openAlertBox({ type: 'error', msg: 'Something went wrong during login.' }))
      .finally(() => setIsLoading(false))
  }

  const inputCls = 'w-full border border-[rgba(0,0,0,0.15)] dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2'

  return (
    <section className='bg-[#f4f6fb] dark:bg-slate-950 min-h-screen w-full relative overflow-y-auto transition-colors'>
      <header className='w-full sticky top-0 left-0 px-6 py-4 flex items-center justify-between z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur shadow'>
        <Link to='/login'>
          {context.siteSettings?.logoUrl ? (
              <img src={context.siteSettings.logoUrl} className='h-[52px] w-auto max-w-[220px] object-contain' alt={context.siteSettings.storeName} />
          ) : context.siteSettings?.storeName && context.siteSettings.storeName !== 'MannerStyle' ? (
              <div className='h-[52px] flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded'>
                  <div className='w-8 h-8 bg-[#0088de] rounded flex items-center justify-center text-white font-bold text-lg'>{context.siteSettings.storeName.charAt(0).toUpperCase()}</div>
                  <span className='font-bold text-[20px] text-gray-800 dark:text-white'>{context.siteSettings.storeName}</span>
              </div>
          ) : (
              <img src='/logo.svg' className='h-[52px] w-auto max-w-[220px] object-contain' alt='Logo' />
          )}
        </Link>
        <div className='flex items-center gap-3'>
          <Button
            onClick={() => context.toggleTheme?.()}
            aria-label={context.isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className='rounded-full !min-w-[40px] !text-[rgba(0,0,0,0.8)] dark:!text-slate-200'
          >
            {context.isDark ? <FaSun /> : <FaMoon />}
          </Button>
          <span className='rounded-full !px-5 flex gap-1 items-center font-medium text-[rgba(0,0,0,0.8)] dark:text-slate-200'>
            Admin Login <RiLoginCircleLine className='text-[18px]' />
          </span>
        </div>
      </header>

      <div className="loginBox card w-[90%] md:w-[45%] mx-auto mt-24 md:mt-32 mb-12 p-8 rounded-lg shadow relative z-10 bg-white dark:bg-slate-900 dark:text-slate-100">
        <h1 className='text-center text-[32px] font-bold leading-tight'>
          Admin Panel <br />
          <span className='font-extrabold text-[#0088de]'>Sign in to continue</span>
        </h1>
        <p className='text-center text-sm opacity-70 mt-2'>Only accounts created by the store owner can sign in here.</p>

        <form className='w-full mt-8 space-y-4 relative' onSubmit={handleSubmit}>
          <div>
            <label htmlFor='admin-email' className='block text-[14px] font-medium mb-1'>Email</label>
            <input id='admin-email' type='email' name='email' autoComplete='username' value={formFields.email} disabled={isLoading} onChange={onChangeInput} className={inputCls} />
          </div>

          <div className='relative'>
            <label htmlFor='admin-password' className='block text-[14px] font-medium mb-1'>Password</label>
            <input id='admin-password' type={isPasswordShow ? 'text' : 'password'} name='password' autoComplete='current-password' value={formFields.password} disabled={isLoading} onChange={onChangeInput} className={inputCls} />
            <Button
              type='button'
              onClick={() => setIsPasswordShow(!isPasswordShow)}
              aria-label={isPasswordShow ? 'Hide password' : 'Show password'}
              className='!absolute top-[35px] right-[10px] z-10 !rounded-full !min-w-[35px] !p-0'
            >
              {isPasswordShow ? <FaRegEyeSlash className='text-[rgba(0,0,0,0.8)] dark:text-slate-200 w-[20px] h-[18px]' /> : <FaRegEye className='text-[rgba(0,0,0,0.8)] dark:text-slate-200 w-[20px] h-[18px]' />}
            </Button>
          </div>

          <div className='flex items-center justify-end'>
            <Link to='/verify-account' className='text-primary font-bold text-[15px] hover:underline' onClick={forgetPassword}>
              Forget Password ?
            </Link>
          </div>

          <Button type='submit' disabled={!validValue || isLoading} className='btn-blue w-full btn-lg'>
            {isLoading ? (<><CircularProgress size={20} color="inherit" /> Signing In</>) : 'Sign In'}
          </Button>
        </form>
      </div>
    </section>
  )
}

export default Login
