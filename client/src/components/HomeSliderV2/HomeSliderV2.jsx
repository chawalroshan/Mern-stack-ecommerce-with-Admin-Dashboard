import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules'
import { fetchDataFromApi } from '../../utils/api'

const FALLBACK_SLIDES = [
  { _id: 'fallback-arrivals', image: '/images/banner-arrivals.svg', title: 'New Arrivals', link: '/productListing' },
  { _id: 'fallback-sale', image: '/images/banner-sale.svg', title: 'Big Saving Days Sale', link: '/productListing' },
]

const HomeSliderV2 = () => {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDataFromApi('/api/sliders/active')
      .then((res) => {
        if (res?.success && Array.isArray(res.sliders)) {
          const active = res.sliders.filter((s) => s.image)
          if (active.length) setSlides(active)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const items = slides.length ? slides : FALLBACK_SLIDES

  if (loading) {
    return (
      <div className="homeSliderV2 py-4">
        <div className="h-[280px] md:h-[460px] w-full animate-pulse rounded-[20px] bg-gray-200 dark:bg-slate-800"></div>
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
        loop={items.length > 1}
        pagination={{ clickable: true }}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        modules={[EffectFade, Navigation, Pagination, Autoplay]}
        className="w-full rounded-[20px] overflow-hidden"
      >
        {items.map((slide) => (
          <SwiperSlide key={slide._id}>
            <div className="item w-full overflow-hidden bg-gray-100 dark:bg-slate-800">
              {slide.link?.startsWith('/') ? (
                <Link to={slide.link} aria-label={slide.title || 'Shop now'}>
                  <img className="w-full h-auto block" src={slide.image} alt={slide.title || 'Banner'} />
                </Link>
              ) : (
                <img className="w-full h-auto block" src={slide.image} alt={slide.title || 'Banner'} />
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  )
}

export default HomeSliderV2
