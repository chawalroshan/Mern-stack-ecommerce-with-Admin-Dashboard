import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules'; // ✅ You missed this line

import 'swiper/css'; // ✅ Required base Swiper styles
import 'swiper/css/navigation'; // ✅ Required styles for navigation buttons

const HomeSlider = () => {
  return (
    <div className="homeSlider py-4">
      <div className="container">
        <Swiper
        spaceBetween={10}
      navigation={true}
      modules={[Navigation, Autoplay]} // ✅ Attach the module
      loop={true}
      autoplay={{
          delay: 2500,
          disableOnInteraction: false,
        }}
      className="mySwiper"
    >
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-sale.svg' alt='Big sale banner' className='w-full'/>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-arrivals.svg' alt='New arrivals banner' className='w-full'/>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-shipping.svg' alt='Free delivery banner' className='w-full'/>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-arrivals.svg' alt='New arrivals banner' className='w-full'/>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-shipping.svg' alt='Free delivery banner' className='w-full'/>
        </div>
      </SwiperSlide>
      <SwiperSlide>
        <div className='item rounded-[20px] overflow-hidden '>
        <img src='/images/banner-sale.svg' alt='Big sale banner' className='w-full'/>
        </div>
      </SwiperSlide>
    </Swiper>

      </div>
    </div>
  );
};

export default HomeSlider;
