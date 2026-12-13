import React, { useEffect, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css/navigation';
import 'swiper/css';
import { IoGiftOutline } from "react-icons/io5";
import { IoStatsChartSharp } from "react-icons/io5";
import { PiChartPieSlice } from "react-icons/pi";
import { BsBank } from "react-icons/bs";
import { RiProductHuntLine } from "react-icons/ri";
import { fetchDataFromApi, getAdminOrders } from '../../utils/api';
import { FiUsers } from "react-icons/fi";

// ponytail: product count uses the fetched page length (perPage=100) because
// getAllProducts returns no total — add a `total` field server-side to fix >100.
const DashboardBoxes = () => {
  const [stats, setStats] = useState({ orders: '—', revenue: '—', products: '—', users: '—' });

  useEffect(() => {
    (async () => {
      const [productsRes, ordersRes, usersRes] = await Promise.all([
        fetchDataFromApi('/api/product/getAllProducts', { page: 1, perPage: 100 }).catch(() => null),
        getAdminOrders().catch(() => null),
        fetchDataFromApi('/api/user/all-users').catch(() => null),
      ]);
      const orders = Array.isArray(ordersRes?.data) ? ordersRes.data : [];
      const revenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      setStats({
        orders: ordersRes?.success ? orders.length.toLocaleString('en-IN') : '—',
        revenue: ordersRes?.success ? `Rs. ${revenue.toLocaleString('en-IN')}` : '—',
        products: productsRes?.success ? (productsRes.products || []).length.toLocaleString('en-IN') : '—',
        users: usersRes?.success ? (usersRes.data || []).length.toLocaleString('en-IN') : '—',
      });
    })();
  }, []);

  const boxes = [
    { icon: <IoGiftOutline className='text-[40px] text-[#3872fa]' />, label: 'Total Orders', value: stats.orders, tail: <IoStatsChartSharp className='text-[50px] text-[#3872fa]' /> },
    { icon: <PiChartPieSlice className='text-[40px] text-[#33aa8f]' />, label: 'Revenue', value: stats.revenue, tail: <IoStatsChartSharp className='text-[50px] text-[#33aa8f]' /> },
    { icon: <RiProductHuntLine className='text-[40px] text-[#3872fa]' />, label: 'Total Products', value: stats.products, tail: <IoStatsChartSharp className='text-[50px] text-[#3872fa]' /> },
    { icon: <FiUsers className='text-[40px] text-[#7043a6]' />, label: 'Total Users', value: stats.users, tail: <BsBank className='text-[50px] text-[#7043a6]' /> },
  ];

  return (
    <div>
      <Swiper slidesPerView={4} spaceBetween={10} pagination={{ clickable: true }} modules={[Navigation]} className="mySwiper">
        {boxes.map((box) => (
          <SwiperSlide key={box.label}>
            <div className="box bg-white dark:bg-slate-900 p-5 cursor-pointer hover:bg-[#fafafa] dark:hover:bg-slate-800 rounded-md border border-[rgba(0,0,0,0.1)] dark:border-slate-700 flex items-center justify-center gap-4">
              {box.icon}
              <div className='info w-[70%]'>
                <h3>{box.label}</h3>
                <b>{box.value}</b>
              </div>
              {box.tail}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default DashboardBoxes;
