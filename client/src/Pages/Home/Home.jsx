import React, { useContext, useState, useEffect } from 'react';
import HomeSlider from '../../components/HomeSlider/HomeSlider';
import HomeCatSlider from '../../components/HomeCatSlider/HomeCatSlider';
import { LiaShippingFastSolid } from "react-icons/lia";
import AdsBannerSlider from '../../components/AdsBannerSlider/AdsBannerSlider';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import ProductSlider from '../../components/ProductSlider/ProductSlider';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import { Navigation } from 'swiper/modules';
import BlogItem from '../../components/BlogItem/BlogItem';
import PersonalizedRecommendations from '../../components/recommendeation/PersonalizedRecommendations';
import { MyContext } from '../../App';
import { fetchDataFromApi } from '../../utils/api';

const Home = () => {
  const [value, setValue] = useState(0);
  const context = useContext(MyContext);
  const userData = context?.userData || {};

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  // Get statistics for display
  const totalProducts = context.products?.length || 0;
  const featuredProducts = context.featuredProducts?.length || 0;

  const hero = context.siteSettings?.hero;

  const [blogs, setBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);

  useEffect(() => {
    fetchDataFromApi('/api/blog', { page: 1, limit: 6 }).then((res) => {
      if (res?.success && res.data) {
        setBlogs(res.data);
      }
      setBlogsLoading(false);
    }).catch(() => setBlogsLoading(false));
  }, []);

  return (
    <>
      {hero?.title && (
        <section className="container mx-auto px-4 pt-6">
          <div className="rounded-2xl bg-gradient-to-r from-[#0088de] to-[#1da1f2] text-white px-6 py-8 sm:px-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-[26px] sm:text-[34px] font-bold leading-tight mb-2">{hero.title}</h2>
              {hero.subtitle && <p className="text-sm sm:text-base opacity-90 mb-4">{hero.subtitle}</p>}
              {hero.buttonText && hero.buttonLink && (
                <a href={hero.buttonLink} className="inline-block bg-white text-[#0088de] font-semibold px-5 py-2 rounded-full hover:opacity-90">{hero.buttonText}</a>
              )}
            </div>
            {hero.imageUrl && <img src={hero.imageUrl} alt="" className="w-full sm:w-[280px] h-[160px] object-cover rounded-xl" />}
          </div>
        </section>
      )}

      <HomeSlider />

      <HomeCatSlider />

      {/* Popular Products Section */}
      <section className="bg-white py-8">
        <div className="container">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="leftSec">
              <h3 className="text-[24px] font-[600] mb-1">Popular Products</h3>
              <p className="text-[14px] font-[400] text-gray-600">
                Showing {totalProducts} amazing products ({featuredProducts} featured)
              </p>
            </div>

            <div className="rightSec">
              <Box
                sx={{
                  maxWidth: { xs: 320, sm: 480 },
                  bgcolor: 'background.paper',
                }}
              >
                <Tabs
                  value={value}
                  onChange={handleChange}
                  variant="scrollable"
                  scrollButtons="auto"
                  aria-label="product categories"
                >
                  <Tab label="All Products" />
                  <Tab label="Featured" />
                  <Tab label="New Arrivals" />
                  <Tab label="Best Sellers" />
                  <Tab label="On Sale" />
                </Tabs>
              </Box>
            </div>
          </div>
          
          {/* Show products based on selected tab */}
          {value === 0 && (
            <ProductSlider items={5} autoplay={true} />
          )}
          {value === 1 && (
            <ProductSlider type="featured" items={5} />
          )}
          {value === 2 && (
            <ProductSlider type="latest" items={5} limit={8} />
          )}
          {value === 3 && (
            <ProductSlider items={5} />
          )}
          {value === 4 && (
            <ProductSlider items={5} />
          )}
        </div>
      </section>

      <section className="py-12 bg-gray-50">
                <div className="container mx-auto px-4">
                    <PersonalizedRecommendations 
                        userId={userData?._id}
                        title="Recommended For You"
                    />
                </div>
            </section>

      {/* Free Shipping Section — threshold from CMS settings (#5) */}
      <section className="py-8 bg-[#f5f5f5]">
        <div className="container">
          <div className="freeShipping w-full md:w-[80%] mx-auto py-4 px-6 bg-gradient-to-r from-red-500 to-orange-500 text-white flex flex-col md:flex-row items-center justify-between rounded-xl mb-8 shadow-lg">
            <div className="col1 flex items-center gap-4 mb-4 md:mb-0">
              <LiaShippingFastSolid className="text-[40px] md:text-[50px]" />
              <div>
                <span className="text-[18px] md:text-[20px] font-[600] uppercase">Free Shipping</span>
                <p className="text-[12px] mt-1">On orders over Rs.{context.siteSettings?.freeShippingThreshold || 2000}</p>
              </div>
            </div>

            <div className="col2 text-center md:text-left mb-4 md:mb-0">
              <p className="mb-0 font-[500] text-[14px] md:text-[16px]">
                Free Delivery Now On Your First Order and over Rs.{context.siteSettings?.freeShippingThreshold || 2000}
              </p>
            </div>

            <div className="col3">
              <p className="font-[600] text-[24px] md:text-[30px]">Rs.{context.siteSettings?.freeShippingThreshold || 2000}*</p>
            </div>
          </div>

          <AdsBannerSlider items={4} />

          {/* Latest Products Section */}
          <section className='py-8 pt-10 bg-white rounded-lg shadow-sm mt-8'>
            <div className="container">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className='text-[24px] font-[600] mb-1'>Latest Products</h3>
                  <p className="text-gray-600 text-[14px]">Fresh arrivals just for you</p>
                </div>
                <button className="text-primary hover:underline text-[14px] font-[500]">
                  View All →
                </button>
              </div>
              <ProductSlider type="latest" items={5} limit={8} />
            </div>
          </section>

          {/* Featured Products Section */}
          <section className='py-8 pt-10 bg-white rounded-lg shadow-sm mt-8'>
            <div className="container">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className='text-[24px] font-[600] mb-1'>Featured Products</h3>
                  <p className="text-gray-600 text-[14px]">Our top picks for you</p>
                </div>
                <button className="text-primary hover:underline text-[14px] font-[500]">
                  View All →
                </button>
              </div>
              <ProductSlider type="featured" items={5} />
            </div>
          </section>

          {/* Blog Section */}
          <section className='py-12 pt-10 bg-white border-t border-[rgba(0,0,0,0.05)] dark:border-slate-800 dark:bg-slate-900'>
            <div className='container mx-auto px-4'>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <span className="text-[16px]">📝</span>
                    </div>
                    <h3 className='text-[24px] font-bold text-gray-900 dark:text-white'>From Our Blog</h3>
                  </div>
                  <p className="text-gray-600 dark:text-slate-400 text-sm mt-1">Latest news, tips, and stories</p>
                </div>
                <button className="text-primary hover:underline font-medium flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-primary/5 transition-colors">
                  View All Posts →
                </button>
              </div>
              {blogsLoading ? (
                <div className='py-10 text-center text-sm text-gray-500'>Loading blogs…</div>
              ) : blogs.length === 0 ? (
                <div className='py-10 text-center text-sm text-gray-500'>No blog posts yet.</div>
              ) : (
                <Swiper
                  slidesPerView={1}
                  spaceBetween={20}
                  navigation={true}
                  modules={[Navigation]}
                  breakpoints={{
                    480: { slidesPerView: 2 },
                    768: { slidesPerView: 3 },
                    1024: { slidesPerView: 4 },
                  }}
                  className="blogSlider"
                >
                  {blogs.map((blog) => (
                    <SwiperSlide key={blog._id}>
                      <BlogItem
                        title={blog.title}
                        excerpt={blog.excerpt}
                        image={blog.image}
                        date={new Date(blog.createdAt).toLocaleDateString()}
                        slug={blog.slug}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              )}
            </div>
          </section>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center relative group">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-white group-hover:text-primary transition-colors">
                <span className="text-[18px]">📦</span>
              </div>
              <h4 className="text-[32px] font-bold">{totalProducts}+</h4>
              <p className="text-primary/90 text-sm mt-2 font-medium">Total Products</p>
            </div>
            <div className="text-center relative group">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-white group-hover:text-primary transition-colors">
                <span className="text-[18px]">⭐</span>
              </div>
              <h4 className="text-[32px] font-bold">{featuredProducts}</h4>
              <p className="text-primary/90 text-sm mt-2 font-medium">Featured Items</p>
            </div>
            <div className="text-center relative group">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-white group-hover:text-primary transition-colors">
                <span className="text-[18px]">🕒</span>
              </div>
              <h4 className="text-[32px] font-bold">24/7</h4>
              <p className="text-primary/90 text-sm mt-2 font-medium">Customer Support</p>
            </div>
            <div className="text-center relative group">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-white group-hover:text-primary transition-colors">
                <span className="text-[18px]">✅</span>
              </div>
              <h4 className="text-[32px] font-bold">100%</h4>
              <p className="text-primary/90 text-sm mt-2 font-medium">Quality Guaranteed</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;