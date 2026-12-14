import React, { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/effect-fade'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules'
import { Button } from '@mui/material'
import { fetchDataFromApi } from '../../utils/api'

const HomeSliderV2 = () => {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDataFromApi('/api/sliders/active')
      .then((res) => {
        if (res?.success && Array.isArray(res.sliders)) {
          setSlides(res.sliders.filter((s) => s.image))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="homeSliderV2 py-4">
        <div className="flex items-center justify-center h-[500px]">
          <div className="animate-pulse rounded-full h-12 w-12 bg-gray-200 dark:bg-slate-800"></div>
        </div>
      </div>
    )
  }

  if (slides.length === 0) {
    return (
      <div className="homeSliderV2 py-4">
        <div className="flex items-center justify-center h-[500px] bg-gray-50 dark:bg-slate-900 rounded-xl">
          <div className="text-center text-gray-500 dark:text-slate-400 text-sm">
            No active sliders. Add one in Admin → Home Slides.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="homeSliderV2 py-4">
      <Swiper
        spaceBetween={0}
        effect="fade"
        navigation={true}
        slidesPerView={1}
        loop={true}
        pagination={{ clickable: true }}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        modules={[EffectFade, Navigation, Pagination, Autoplay]}
        className="w-full h-[500px]"
      >
        {slides.map((slide, idx) => (
          <SwiperSlide key={slide._id || idx}>
            <div className="item w-full h-[500px] overflow-hidden relative">
              <img
                className="w-full h-[500px] object-cover"
                src={slide.image}
                alt={slide.title || 'Banner'}
              />
              <div className="info absolute inset-0 z-10 p-8 flex items-center flex-col justify-between bg-gradient-to-t from-black/70 via-black/20 to-transparent">
                <div>
                  <h4 className="text-[16px] font-[500] mb-2 text-white uppercase tracking-wider">
                    {slide.title || 'Big Saving Days Sale'}
                  </h4>
                  <h2 className="text-[32px] font-[700] mb-4 text-white font-serif leading-tight">
                    {slide.link ? 'Shop New Collection' : 'Discover New Trends'}
                  </h2>
                </div>
                {slide.link && (
                  <a
                    href={slide.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-org px-8 py-3 rounded-full text-sm font-bold uppercase tracking-wider transition-all hover:bg-primary hover:text-white"
                  >
                    SHOP NOW
                  </a>
                )}
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}

export default HomeSliderV2
