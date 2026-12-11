import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
// import required modules
import { Navigation } from 'swiper/modules';
import BannerBox from '../BannerBox/BannerBox';

const AdsBannerSlider = (props) => {
    return (
        <>
            <Swiper
                slidesPerView={props.items}
                spaceBetween={10}
                navigation={true}
                modules={[Navigation]}
                className="smlBtn"
            >
                <SwiperSlide>
                    <BannerBox img={'/images/ad-fashion.svg'} link={'/'}/>
                </SwiperSlide>
                <SwiperSlide>
                    <BannerBox img={'/images/ad-electronics.svg'} />
                </SwiperSlide>

                <SwiperSlide>
                    <BannerBox img={'/images/ad-home.svg'} />
                </SwiperSlide>

                <SwiperSlide>
                    <BannerBox img={'/images/ad-beauty.svg'} />
                </SwiperSlide>

                <SwiperSlide>
                    <BannerBox img={'/images/ad-fashion.svg'} />
                </SwiperSlide>

                <SwiperSlide>
                    <BannerBox img={'/images/ad-fashion.svg'} />
                </SwiperSlide>


            </Swiper>
        </>
    )
}

export default AdsBannerSlider
