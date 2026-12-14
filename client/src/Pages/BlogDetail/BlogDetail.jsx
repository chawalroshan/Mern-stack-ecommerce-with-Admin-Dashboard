import React, { useContext, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MyContext } from '../../App'
import { fetchDataFromApi } from '../../utils/api'
import { IoMdTime } from "react-icons/io"

const BlogDetail = () => {
  const { slug } = useParams()
  const context = useContext(MyContext)
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchBlog()
  }, [slug])

  const fetchBlog = async () => {
    try {
      const res = await fetchDataFromApi(`/api/blog/${slug}`)
      if (res?.success && res.data) {
        setBlog(res.data)
      } else {
        setError(true)
      }
    } catch (err) {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <section className='py-10 w-full min-h-screen flex items-center justify-center'>
      <div className='text-center'>
        <p className='text-sm text-gray-500 dark:text-slate-400'>Loading blog…</p>
      </div>
    </section>
  )

  if (error || !blog) return (
    <section className='py-10 w-full'>
      <div className='container mx-auto px-4 text-center py-20'>
        <h1 className='text-[32px] font-bold text-gray-900 dark:text-white mb-4'>Blog Not Found</h1>
        <p className='text-gray-600 dark:text-slate-400 mb-6'>The blog post you\'re looking for doesn\'t exist.</p>
        <Link to='/' className='text-primary hover:underline font-medium'>Back to Home</Link>
      </div>
    </section>
  )

  return (
    <section className='py-10 w-full bg-[#f4f6fb] dark:bg-slate-950 min-h-screen'>
      <div className='container mx-auto px-4'>
        {/* Breadcrumb */}
        <nav className='mb-6'>
          <Link to='/' className='text-sm text-gray-500 dark:text-slate-400 hover:underline'>Home</Link>
          <span className='text-sm text-gray-400 dark:text-slate-500 mx-2'>/</span>
          <Link to='/blog' className='text-sm text-gray-500 dark:text-slate-400 hover:underline'>Blog</Link>
          <span className='text-sm text-gray-400 dark:text-slate-500 mx-2'>/</span>
          <span className='text-sm text-gray-900 dark:text-slate-300 font-medium'>{blog.title}</span>
        </nav>

        <article className='bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-[rgba(0,0,0,0.1)] dark:border-slate-700 overflow-hidden'>
          {/* Featured Image */}
          {blog.image && (
            <div className='relative h-[400px] w-full overflow-hidden'>
              <img
                src={blog.image}
                alt={blog.title}
                className='w-full h-full object-cover'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent'></div>
              <div className='absolute bottom-6 left-6 right-6 text-white'>
                <span className='text-[11px] font-medium px-2 py-1 rounded bg-primary text-white text-xs uppercase inline-block mb-3'>
                  {blog.category}
                </span>
                <h1 className='text-[36px] font-bold mb-2 line-clamp-2'>{blog.title}</h1>
                <div className='flex items-center gap-4 text-xs text-gray-300'>
                  <span><IoMdTime className='text-[14px] mr-1' /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                  <span className='flex items-center'><IoMdTime className='text-[14px] mr-1' /> {blog.readTime || '5 min read'}</span>
                  <span>By {blog.author}</span>
                </div>
              </div>
            </div>
          )}

          <div className='prose max-w-none px-0 py-12 dark:prose-invert'>
            <div
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          </div>

          <div className='mt-12 pt-8 border-t border-[rgba(0,0,0,0.1)] dark:border-slate-700 flex items-center justify-between'>
            <Link to='/blog' className='text-primary hover:underline font-medium flex items-center gap-2'>
              ← Back to Blog
            </Link>
            <div className='flex gap-2'>
              <button className='text-primary hover:underline'>Share</button>
              <button className='text-primary hover:underline'>Bookmark</button>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export default BlogDetail
