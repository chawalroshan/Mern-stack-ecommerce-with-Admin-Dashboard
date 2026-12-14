import React, { useEffect, useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import { fetchDataFromApi } from '../../utils/api'

const HomeSlider = () => {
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
      <div className="homeSlider py-4">
        <div className="container">
          <div className="flex items-center justify-center h-64">
            <div className="animate-pulse rounded-full h-12 w-12 bg-gray-200 dark:bg-slate-800"></div>
          </div>
        </div>
      </div>
    )
  }

  if (slides.length === 0) {
    return (
      <div className="homeSlider py-4">
        <div className="container">
          <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-slate-900 rounded-xl">
            <div className="text-center text-gray-500 dark:text-slate-400 text-sm">
              No active sliders. Add one in Admin → Home Slides.
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="homeSlider py-4">
      <div className="container">
        <Swiper
          spaceBetween={0}
          navigation={true}
          modules={[Navigation, Autoplay]}
          loop={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
          }}
          className="mySwiper w-full"
        >
          {slides.map((slide, idx) => (
            <SwiperSlide key={slide._id || idx}>
              <div className="item rounded-[20px] overflow-hidden group relative">
                <img
                  src={slide.image}
                  alt={slide.title || 'Banner'}
                  className="w-full h-[400px] md:h-[500px] object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {slide.link && (
                  <LinkToProduct slide={slide} />
                )}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  )
}

const LinkToProduct = ({ slide }) => (
  <a href={slide.link || '/'} target="_blank" rel="noopener noreferrer" className="absolute inset-0 z-10 cursor-pointer"></a>
)

export default HomeSlider
