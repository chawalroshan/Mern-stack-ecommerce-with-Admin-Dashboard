import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchDataFromApi } from '../../utils/api'
import { IoMdSearch } from 'react-icons/io'
import { FaRegFileAlt } from 'react-icons/fa'

const CATEGORIES = ['Fashion', 'Styling', 'Sustainability', 'Accessories', 'Lifestyle']

const BlogListing = () => {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)

    const params = { page: 1, limit: 20 }
    if (search) params.search = search
    if (category) params.category = category

    fetchDataFromApi('/api/blog', params)
      .then((res) => {
        if (active) setBlogs(res?.success ? res.data || [] : [])
      })
      .catch(() => {
        if (active) setBlogs([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [search, category])

  return (
    <section className='py-10 w-full min-h-[70vh]'>
      <div className='container'>
        <div className='mb-8'>
          <h1 className='text-[30px] font-bold text-black mb-1'>From Our Blog</h1>
          <p className='text-gray-600'>Latest news, tips, and stories</p>
        </div>

        {/* Search & Filter */}
        <div className='flex flex-col md:flex-row gap-3 mb-8'>
          <div className='relative flex-1'>
            <IoMdSearch className='pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[18px] text-gray-400' />
            <input
              type='text'
              placeholder='Search blogs…'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full h-[44px] bg-white border border-black/10 rounded-md focus:border-primary focus:outline-none pl-11 pr-4 text-sm text-gray-800 placeholder:text-gray-400'
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className='h-[44px] bg-white border border-black/10 rounded-md focus:border-primary focus:outline-none px-4 text-sm text-gray-800'
          >
            <option value=''>All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {[0, 1, 2].map((i) => (
              <div key={i} className='bg-white rounded-xl border border-black/5 overflow-hidden'>
                <div className='h-44 animate-pulse bg-gray-100' />
                <div className='p-5 space-y-3'>
                  <div className='h-4 w-3/4 animate-pulse rounded bg-gray-100' />
                  <div className='h-3 w-full animate-pulse rounded bg-gray-100' />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className='bg-white rounded-xl border border-black/5 py-16 text-center'>
            <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
              <FaRegFileAlt className='text-[20px]' />
            </div>
            <p className='font-medium text-gray-800'>No blog posts found</p>
            <p className='text-sm text-gray-500 mt-1'>
              {search || category ? 'Try a different search or category.' : 'Check back soon for new articles.'}
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {blogs.map((blog) => (
              <Link key={blog._id} to={`/blog/${blog.slug}`} className='group block'>
                <article className='h-full bg-white rounded-xl border border-black/5 overflow-hidden shadow-sm hover:shadow-md transition-shadow'>
                  <div className='h-44 overflow-hidden bg-gray-100'>
                    <img
                      src={blog.image || '/images/blog-1.svg'}
                      alt={blog.title}
                      className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
                    />
                  </div>
                  <div className='p-5'>
                    <span className='text-[11px] font-medium px-2 py-1 rounded bg-primary text-white uppercase tracking-wide mb-2 inline-block'>
                      {blog.category || 'General'}
                    </span>
                    <h3 className='text-[18px] font-bold text-black mb-2 line-clamp-2'>
                      {blog.title}
                    </h3>
                    <p className='text-sm text-gray-600 mb-4 line-clamp-3'>
                      {blog.excerpt}
                    </p>
                    <div className='flex items-center justify-between pt-4 border-t border-black/5'>
                      <span className='text-xs text-gray-500'>
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                      <span className='text-xs text-primary font-medium group-hover:underline'>Read more →</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default BlogListing
