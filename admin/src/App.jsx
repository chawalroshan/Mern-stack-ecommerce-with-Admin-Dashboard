import React, { useEffect, useMemo, useState } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { MyContext } from './context/MyContext'
import './App.css'
import Dashboard from './Pages/Dashboard/Dashboard'
import Header from './components/Header/Header'
import Sidebar from './components/Sidebar/Sidebar'
import Login from './Pages/Login/Login'
import Products from './Pages/Products/Products'
import toast, { Toaster } from 'react-hot-toast'
import Dialog from '@mui/material/Dialog'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { IoMdClose } from "react-icons/io"
import Slide from '@mui/material/Slide'
import AddProduct from './Pages/Products/AddProduct'
import HomeSliderBanners from './Pages/HomeSliderBanners/HomeSliderBanners'
import AddHomeSlide from './Pages/HomeSliderBanners/AddHomeSlide'
import Category from './Pages/Category/Category'
import AddCategory from './Pages/Category/AddCategory'
import AddSubCategory from './Pages/SubCategory/AddSubCategory'
import SubCategoryList from './Pages/SubCategory/SubCategoryList'
import Users from './Pages/Users/Users'
import Orders from './Pages/Orders/Orders'
import Forgetpassword from './Pages/ForgetPassword/Forgetpassword'
import VerifyAccount from './Pages/VerifyAccount/VerifyAccount'
import ResetPassword from './Pages/ResetPassword/ResetPassword'
import { fetchDataFromApi } from './utils/api'
import Profile from './Pages/Profile/Profile'
import AddAddress from './Pages/Address/AddAddress'
import EditCategory from './Pages/Category/editCategory'
import EditSubCategory from './Pages/SubCategory/EditSubCategory'
import EditProduct from './Pages/Products/EditProduct'
import AIAssistant from './components/AIAssistant/AIAssistant'
import EditCategory from './Pages/Category/editCategory'
import EditSubCategory from './Pages/SubCategory/EditSubCategory'
import EditProduct from './Pages/Products/EditProduct'
import AIAssistant from './components/AIAssistant/AIAssistant'
import SiteSettings from './Pages/Settings/Settings'
import BlogList from './Pages/Blog/BlogList'
import AddEditBlog from './Pages/Blog/AddEditBlog'
import { useNavigate } from 'react-router-dom'

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />
})

function Layout() {
  const context = React.useContext(MyContext)
  const { isSidebarOpen } = context
  return (
    <section className='main bg-[#f4f6fb] dark:bg-slate-950 min-h-screen transition-colors'>
      <Header />
      <div className="containerMain flex">
        <div className={`overflow-hidden sidebarWrapper ${isSidebarOpen ? 'w-[18%]' : 'w-[0px] opacity-0'} transition-all`}>
          <Sidebar />
        </div>
        <div className={`contentRight py-4 px-5 ${!isSidebarOpen ? 'w-[100%]' : 'w-[82%]'} transition-all`}>
          <Outlet />
        </div>
      </div>
      <AIAssistant />
    </section>
  )
}

// ponytail: guards use <Navigate>, never window.location — the old
// `window.location.href='/login'` in a mount effect reloaded /login itself forever.
function ProtectedRoute() {
  const { isLogin, authLoading } = React.useContext(MyContext)
  if (authLoading) return <div className='min-h-screen flex items-center justify-center text-sm text-gray-500 dark:text-slate-400'>Loading admin…</div>
  if (!isLogin) return <Navigate to='/login' replace />
  return <Layout />
}

function GuestRoute({ children }) {
  const { isLogin, authLoading } = React.useContext(MyContext)
  if (!authLoading && isLogin) return <Navigate to='/' replace />
  return children
}

// Router lives at module level: creating it inside App() rebuilt it on every
// render (sidebar toggle, login state), remounting the whole tree.
const router = createBrowserRouter([
  { path: '/login', element: <GuestRoute><Login /></GuestRoute> },
  { path: '/signup', element: <Navigate to='/login' replace /> },
  { path: '/forgot-password', element: <Forgetpassword /> },
  { path: '/verify-account', element: <VerifyAccount /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/products', element: <Products /> },
      { path: '/product/edit/:id', element: <EditProduct /> },
      { path: '/homeSlider/list', element: <HomeSliderBanners /> },
      { path: '/category/list', element: <Category /> },
      { path: '/category/edit/:id', element: <EditCategory /> },
      { path: '/subCategory/list', element: <SubCategoryList /> },
      { path: '/sub-category/edit/:id', element: <EditSubCategory /> },
      { path: '/users', element: <Users /> },
      { path: '/orders', element: <Orders /> },
      { path: '/profile', element: <Profile /> },
      { path: '/settings', element: <SiteSettings /> },
      { path: '/blog', element: <BlogList /> },
      { path: '/blog/add', element: <AddEditBlog onClose={() => navigate('/blog')} /> },
      { path: '/blog/edit/:id', element: <AddEditBlog onClose={() => navigate('/blog')} /> },
    ],
  },
  { path: '*', element: <Navigate to='/' replace /> },
])

function App() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isLogin, setIsLogin] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [userData, setUserData] = useState(null)
  const [siteSettings, setSiteSettings] = useState(null)
  const [isDark, setIsDark] = useState(() =>
    typeof window !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  )
  const [isOpenFullScreenPanel, setIsOpenFullScreenPanel] = useState({ open: false, model: '' })

  useEffect(() => {
    if (siteSettings?.storeName) document.title = `${siteSettings.storeName} Admin`
  }, [siteSettings])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('admin-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const muiTheme = useMemo(
    () => createTheme({ palette: { mode: isDark ? 'dark' : 'light' } }),
    [isDark]
  )

  const openAlertBox = ({ type, msg }) => {
    if (type === 'success') toast.success(msg)
    if (type === 'error') toast.error(msg)
  }

  // CMS settings (public): drives the dynamic logo/store name in the shell.
  useEffect(() => {
    fetchDataFromApi('/api/site/settings').then((res) => {
      if (res?.success && res.data) setSiteSettings(res.data)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setIsLogin(false)
      setAuthLoading(false)
      return
    }
    fetchDataFromApi('/api/user/user-details')
      .then((response) => {
        const user = response?.data
        if (user?.role === 'ADMIN') {
          setUserData(user)
          setIsLogin(true)
        } else if (response?.message && response.message !== 'Something went wrong') {
          // Non-admin or expired session: admin panel is login-only for ADMIN role.
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          setIsLogin(false)
        }
      })
      .finally(() => setAuthLoading(false))
  }, [])

  const values = {
    isSidebarOpen,
    setIsSidebarOpen,
    isLogin,
    setIsLogin,
    authLoading,
    isDark,
    toggleTheme: () => setIsDark((v) => !v),
    isOpenFullScreenPanel,
    setIsOpenFullScreenPanel,
    openAlertBox,
    userData,
    setUserData,
    siteSettings,
    setSiteSettings,
  }

  return (
    <ThemeProvider theme={muiTheme}>
      <MyContext.Provider value={values}>
        <RouterProvider router={router} />
        <Dialog
          fullScreen
          open={isOpenFullScreenPanel.open}
          onClose={() => setIsOpenFullScreenPanel({ open: false })}
          slots={{ transition: Transition }}
        >
          <AppBar sx={{ position: 'relative' }}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={() => setIsOpenFullScreenPanel({ open: false })} aria-label="close">
                <IoMdClose />
              </IconButton>
              <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
                {isOpenFullScreenPanel?.model}
              </Typography>
            </Toolbar>
          </AppBar>
          {isOpenFullScreenPanel?.model === 'Add Product' && <AddProduct />}
          {isOpenFullScreenPanel?.model === 'Add New Category' && <AddCategory />}
          {isOpenFullScreenPanel?.model === 'Add New Sub Category' && <AddSubCategory />}
          {isOpenFullScreenPanel?.model === 'Add New Address' && <AddAddress />}
          {isOpenFullScreenPanel.model === 'Home Slider Banners' && <HomeSliderBanners />}
          {isOpenFullScreenPanel.model === 'Add Home Slide' && <AddHomeSlide />}
        </Dialog>
        <Toaster />
      </MyContext.Provider>
    </ThemeProvider>
  )
}

export default App
