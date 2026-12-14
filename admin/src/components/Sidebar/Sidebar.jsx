import Button from '@mui/material/Button';
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RxDashboard } from "react-icons/rx";
import { FaRegImage } from "react-icons/fa";
import { FiUsers } from "react-icons/fi";
import { RiProductHuntLine } from "react-icons/ri";
import { TbCategory } from "react-icons/tb";
import { IoBagCheckOutline } from "react-icons/io5";
import { IoIosLogOut } from "react-icons/io";
import { FaCog } from "react-icons/fa";
import { FaRegFileAlt } from "react-icons/fa";
import { FaAngleDown } from "react-icons/fa";
import { Collapse } from 'react-collapse';
import { MyContext } from '../../context/MyContext';
import AddHomeSlide from '../../Pages/HomeSliderBanners/AddHomeSlide';
import HomeSliderBanners from '../../Pages/HomeSliderBanners/HomeSliderBanners';


const Sidebar = () => {
    const context = useContext(MyContext);//context
    const navigate = useNavigate();
    const [submenuIndex, setSubmenuIndex] = useState(null);

    const logout = () => {
        context.setIsLogin(false);
        context.setUserData(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        navigate('/login');
    };

    const isOpenSubMenu = (index) => {
        setSubmenuIndex(submenuIndex === index ? null : index);
    };


    return (
        <div className={`sidebar fixed top-0 left-0 bg-[#f1f1f1] h-full border-r border-[rgba(0,0,0,0.1)] py-2 px-3 transition-all duration-300 ${context.isSidebarOpen ? 'w-[18%]' : 'w-0'}`}>

            <div className='py-2 w-full'>
                <Link to='/'>
                    {context.siteSettings?.logoUrl ? (
                        <img src={context.siteSettings.logoUrl} className='h-[52px] w-auto max-w-[230px] object-contain p-0 m-0' alt={context.siteSettings.storeName} />
                    ) : context.siteSettings?.storeName && context.siteSettings.storeName !== 'MannerStyle' ? (
                        <div className='h-[52px] flex items-center gap-2 bg-white dark:bg-slate-900 p-2 rounded'>
                            <div className='w-8 h-8 bg-[#0088de] rounded flex items-center justify-center text-white font-bold text-lg'>{context.siteSettings.storeName.charAt(0).toUpperCase()}</div>
                            <span className='font-bold text-[18px] text-gray-800 dark:text-white'>{context.siteSettings.storeName}</span>
                        </div>
                    ) : (
                        <img src='/logo.svg' className='h-[52px] w-auto max-w-[230px] object-contain p-0 m-0' alt='Logo' />
                    )}
                </Link>
            </div>

            <ul className='list-none mt-4'>
                <li>
                    <Link to='/'>
                        <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                            <RxDashboard className='text-[18px]' />
                            <span>Dashboard</span>
                        </Button>
                    </Link>
                </li>

                <li>
                    <Button
                        className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'
                        onClick={() => isOpenSubMenu(1)}
                    >
                        <FaRegImage className='text-[18px]' />
                        <span>Home Slides</span>
                        <span className='ml-auto flex items-center justify-center w-[30px] h-[30px]'>
                            <FaAngleDown className={`transition-all ${submenuIndex === 1 ? 'rotate-180 ' : ''}`} />
                        </span>
                    </Button>

                    <Collapse isOpened={submenuIndex === 1} className='w-full'>
                        <ul className='w-full pl-4 mt-2 list-none'>
                            <li className='w-full'>
                            <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3' onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Home Slider Banners' })}>
                                    <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                    Home Banner List
                                </Button>
                            </li>
                            <li className='w-full'>
                                <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3' onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add Home Slide' })}>
                                    <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                    Add Home Banner Slide
                                </Button>
                            </li>
                        </ul>
                    </Collapse>
                </li>

                <li>
                    <Link to='/users'>
                        <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                            <FiUsers className='text-[18px]' />
                            <span>Users</span>
                        </Button>
                    </Link>
                </li>

                <li>
                    <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]' onClick={() => isOpenSubMenu(3)}>
                        <RiProductHuntLine className='text-[18px]' />
                        <span>Products</span>
                        <span className='ml-auto flex items-center justify-center w-[30px] h-[30px]'><FaAngleDown className={`transition-all ${submenuIndex === 3 ? 'rotate-180 ' : ''}`} /></span>

                    </Button>
                    <Collapse isOpened={submenuIndex === 3} className='w-full'>
                        <ul className='w-full pl-4 mt-2 list-none'>
                            <li className='w-full'>
                                <Link to='/products'>
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3'>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        product List
                                    </Button>
                                </Link>
                            </li>
                            <li className='w-full'>
                                {/* <Link to='/add-product'> */}
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3' onClick={() => context.setIsOpenFullScreenPanel(
                                        {
                                            open: true,
                                            model: 'Add Product'
                                        }
                                    )}>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        product upload
                                    </Button>
                                {/* </Link> */}
                            </li>
                        </ul>
                    </Collapse>
                </li>

                <li>
                    <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]' onClick={() => isOpenSubMenu(4)}>
                        <TbCategory className='text-[18px]' />
                        <span>Category</span>
                        <span className='ml-auto flex items-center justify-center w-[30px] h-[30px]'><FaAngleDown className={`transition-all ${submenuIndex === 4 ? 'rotate-180 ' : ''}`} /></span>
                    </Button>
                    <Collapse isOpened={submenuIndex === 4} className='w-full'>
                        <ul className='w-full pl-4 mt-2 list-none'>
                            <li className='w-full'>
                                <Link to='/category/list'>
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3'>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        Category list
                                    </Button>
                                </Link>
                            </li>
                            <li className='w-full'>
                                
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3'   onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Category' })}>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        add a category
                                    </Button>
                                
                            </li>
                            <li className='w-full'>
                                <Link to='/subCategory/list'>
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3'>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        sub category List
                                    </Button>
                                </Link>
                            </li>
                            <li className='w-full'>
                                
                                    <Button className='!text-[rgba(0,0,0,0.8)] !capitalize !justify-start !w-full !text-[13px] !font-[500] !pl-9 flex gap-3'  onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Sub Category' })}>
                                        <span className='block w-[5px] h-[5px] rounded-full bg-[rgba(0,0,0,0.2)] '></span>
                                        add a sub category
                                    </Button>
                               
                            </li>
                        </ul>
                    </Collapse>
                </li>

                <li>
                    <Link to='/orders'>
                        <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                            <IoBagCheckOutline className='text-[18px]' />
                            <span>Orders</span>
                        </Button>
                    </Link>
                </li>

                <li>
                    <Link to='/settings'>
                        <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                            <FaCog className='text-[18px]' />
                            <span>Site Settings (CMS)</span>
                        </Button>
                    </Link>
                </li>

                <li>
                    <Link to='/blog'>
                        <Button className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                            <FaRegFileAlt className='text-[18px]' />
                            <span>Blog Posts</span>
                        </Button>
                    </Link>
                </li>

                <li>
                    <Button onClick={logout} className='w-full !capitalize !justify-start flex items-center !gap-3 text-[14px] !text-[rgba(0,0,0,0.8)] !font-[500] !py-2 hover:!bg-[#f1f1f1]'>
                        <IoIosLogOut className='text-[18px]' />
                        <span>Logout</span>
                    </Button>
                </li>
            </ul>
        </div>
    );
};

export default Sidebar;
