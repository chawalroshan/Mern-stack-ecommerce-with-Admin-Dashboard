import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/navigation'
import { Navigation } from 'swiper/modules'

const AdsBannerSlider = (props) => {
    return (
        <>
            <Swiper
                slidesPerView={props.items}
                spaceBetween={12}
                navigation={true}
                modules={[Navigation]}
                className="smlBtn w-full"
            >
                <SwiperSlide>
                    <div className='relative overflow-hidden rounded-xl group cursor-pointer'>
                        <img src='/images/ad-fashion.svg' className='w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-300' alt='Fashion Banner' />
                        <div className='absolute inset-0 bg-black/40 flex items-end pb-6 px-6'>
                            <span className='text-[12px] font-medium uppercase tracking-wider text-primary-400'>Fashion</span>
                            <h3 className='text-[20px] font-bold text-white mb-2'>Up to 50% Off</h3>
                            <span className='text-xs text-white/80'>Shop Spring Collection →</span>
                        </div>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className='relative overflow-hidden rounded-xl group cursor-pointer'>
                        <img src='/images/ad-electronics.svg' className='w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-300' alt='Electronics Banner' />
                        <div className='absolute inset-0 bg-black/40 flex items-end pb-6 px-6'>
                            <span className='text-[12px] font-medium uppercase tracking-wider text-primary-400'>Electronics</span>
                            <h3 className='text-[20px] font-bold text-white mb-2'>New Arrivals</h3>
                            <span className='text-xs text-white/80'>Latest Gadgets →</span>
                        </div>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className='relative overflow-hidden rounded-xl group cursor-pointer'>
                        <img src='/images/ad-home.svg' className='w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-300' alt='Home Banner' />
                        <div className='absolute inset-0 bg-black/40 flex items-end pb-6 px-6'>
                            <span className='text-[12px] font-medium uppercase tracking-wider text-primary-400'>Home</span>
                            <h3 className='text-[20px] font-bold text-white mb-2'>Home Essentials</h3>
                            <span className='text-xs text-white/80'>Decor & Furniture →</span>
                        </div>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className='relative overflow-hidden rounded-xl group cursor-pointer'>
                        <img src='/images/ad-beauty.svg' className='w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-300' alt='Beauty Banner' />
                        <div className='absolute inset-0 bg-black/40 flex items-end pb-6 px-6'>
                            <span className='text-[12px] font-medium uppercase tracking-wider text-primary-400'>Beauty</span>
                            <h3 className='text-[20px] font-bold text-white mb-2'>Glow Up</h3>
                            <span className='text-xs text-white/80'>Skincare Essentials →</span>
                        </div>
                    </div>
                </SwiperSlide>
            </Swiper>
        </>
    )
}

export default AdsBannerSlider
