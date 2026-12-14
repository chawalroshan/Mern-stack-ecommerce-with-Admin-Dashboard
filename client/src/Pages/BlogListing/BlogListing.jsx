import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MyContext } from '../../App'
import { fetchDataFromApi } from '../../utils/api'

const BlogListing = () => {
  const context = useContext(MyContext)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  useEffect(() => {
    fetchBlogs()
  }, [search, category])

  const fetchBlogs = async () => {
    setLoading(true)
    const params = { page: 1, limit: 20 }
    if (search) params.search = search
    if (category) params.category = category
    const res = await fetchDataFromApi('/api/blog', params)
    if (res?.success) {
      setBlogs(res.data || [])
    }
    setLoading(false)
  }

  const categories = ['Fashion', 'Styling', 'Sustainability', 'Accessories', 'Lifestyle']

  if (loading) return (
    <section className='py-10 w-full'>
      <div className='container'>
        <div className='text-center py-10 text-sm text-gray-500 dark:text-slate-400'>Loading blogs…</div>
      </div>
    </section>
  )

  return (
    <section className='py-10 w-full bg-[#f4f6fb] dark:bg-slate-950 min-h-screen'>
      <div className='container mx-auto px-4'>
        <div className='flex items-center justify-between mb-8'>
          <div>
            <h1 className='text-[32px] font-bold text-gray-900 dark:text-white mb-2'>From Our Blog</h1>
            <p className='text-gray-600 dark:text-slate-400'>Latest news, tips, and stories</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className='flex flex-col md:flex-row gap-4 mb-8'>
          <div className='flex-1'>
            <input
              type='text'
              placeholder='Search blogs…'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className='w-full h-[44px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-primary focus:outline-none px-4 py-2 text-sm dark:text-white'
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className='h-[44px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-primary focus:outline-none px-4 py-2 text-sm dark:text-white'
          >
            <option value=''>All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {blogs.length === 0 ? (
          <div className='py-10 text-center'>
            <p className='text-gray-500 dark:text-slate-400'>No blog posts found.</p>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {blogs.map((blog) => (
              <Link key={blog._id} to={`/blog/${blog.slug}`} className='block'>
                <div className='bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-[rgba(0,0,0,0.1)] dark:border-slate-700 overflow-hidden hover:shadow-md transition-shadow'>
                  <div className='h-48 overflow-hidden'>
                    <img
                      src={blog.image || '/images/blog-1.svg'}
                      alt={blog.title}
                      className='w-full h-full object-cover transition-all group-hover:scale-105'
                    />
                  </div>
                  <div className='p-5'>
                    <span className='text-[11px] font-medium px-2 py-1 rounded bg-primary text-white text-xs uppercase mb-2 inline-block'>
                      {blog.category}
                    </span>
                    <h3 className='text-[18px] font-bold text-gray-900 dark:text-white mb-2 line-clamp-2'>
                      {blog.title}
                    </h3>
                    <p className='text-sm text-gray-600 dark:text-slate-400 mb-3 line-clamp-3'>
                      {blog.excerpt}
                    </p>
                    <div className='flex items-center justify-between pt-4 border-t border-[rgba(0,0,0,0.1)] dark:border-slate-700'>
                      <span className='text-xs text-gray-500 dark:text-slate-400'>
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                      <span className='text-xs text-primary font-medium'>Read more →</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default BlogListing
