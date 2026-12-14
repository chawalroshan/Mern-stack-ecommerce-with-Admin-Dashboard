import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Navigation, Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import { fetchDataFromApi } from '../../utils/api'

// The banners the home page used before sliders became dynamic. Used as a
// fallback so the hero never collapses when no slider is published yet.
const FALLBACK_SLIDES = [
  { _id: 'fallback-sale', image: '/images/banner-sale.svg', title: 'Big Saving Days Sale', link: '/productListing' },
  { _id: 'fallback-arrivals', image: '/images/banner-arrivals.svg', title: 'New Arrivals', link: '/productListing' },
  { _id: 'fallback-shipping', image: '/images/banner-shipping.svg', title: 'Free Delivery', link: '/productListing' },
]

const SlideImage = ({ slide }) => {
  const image = (
    <img
      src={slide.image}
      alt={slide.title || 'Banner'}
      className='w-full h-auto block'
    />
  )

  if (!slide.link) return image

  return slide.link.startsWith('/') ? (
    <Link to={slide.link} aria-label={slide.title || 'Shop now'}>{image}</Link>
  ) : (
    <a href={slide.link} target='_blank' rel='noopener noreferrer' aria-label={slide.title || 'Shop now'}>{image}</a>
  )
}

const HomeSlider = () => {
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
      <div className="homeSlider py-4">
        <div className="container">
          <div className="h-[220px] md:h-[420px] w-full animate-pulse rounded-[20px] bg-gray-200 dark:bg-slate-800"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="homeSlider py-4">
      <div className="container">
        <Swiper
          spaceBetween={10}
          navigation={true}
          modules={[Navigation, Autoplay]}
          loop={items.length > 1}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
          }}
          className="mySwiper w-full"
        >
          {items.map((slide) => (
            <SwiperSlide key={slide._id}>
              <div className="item rounded-[20px] overflow-hidden bg-gray-100 dark:bg-slate-800">
                <SlideImage slide={slide} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  )
}

export default HomeSlider
