import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchDataFromApi } from '../../utils/api'
import { IoMdTime, IoMdPerson, IoMdEye, IoMdCalendar } from 'react-icons/io'

const readTimeFor = (html = '') => {
  const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

const BlogDetail = () => {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(false)

    fetchDataFromApi(`/api/blog/${slug}`)
      .then((res) => {
        if (!active) return
        if (res?.success && res.data) setBlog(res.data)
        else setError(true)
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [slug])

  const readTime = useMemo(() => readTimeFor(blog?.content), [blog?.content])

  if (loading) {
    return (
      <section className='py-10 w-full min-h-[60vh] flex items-center justify-center'>
        <p className='text-sm text-gray-500'>Loading blog…</p>
      </section>
    )
  }

  if (error || !blog) {
    return (
      <section className='py-10 w-full'>
        <div className='container text-center py-20'>
          <h1 className='text-[32px] font-bold text-black mb-3'>Blog Not Found</h1>
          <p className='text-gray-600 mb-6'>The blog post you're looking for doesn't exist.</p>
          <Link to='/blog' className='text-primary hover:underline font-medium'>Back to Blog</Link>
        </div>
      </section>
    )
  }

  const meta = (
    <div className='flex flex-wrap items-center gap-4 text-xs text-gray-500'>
      <span className='flex items-center gap-1'><IoMdCalendar className='text-[14px]' /> {new Date(blog.createdAt).toLocaleDateString()}</span>
      <span className='flex items-center gap-1'><IoMdTime className='text-[14px]' /> {readTime}</span>
      <span className='flex items-center gap-1'><IoMdPerson className='text-[14px]' /> {blog.author}</span>
      <span className='flex items-center gap-1'><IoMdEye className='text-[14px]' /> {blog.views || 0} views</span>
    </div>
  )

  return (
    <section className='py-8 w-full min-h-screen'>
      <div className='container'>
        {/* Breadcrumb */}
        <nav className='mb-5 flex items-center flex-wrap'>
          <Link to='/' className='text-sm text-gray-500 hover:text-primary hover:underline'>Home</Link>
          <span className='text-sm text-gray-400 mx-2'>/</span>
          <Link to='/blog' className='text-sm text-gray-500 hover:text-primary hover:underline'>Blog</Link>
          <span className='text-sm text-gray-400 mx-2'>/</span>
          <span className='text-sm text-black font-medium line-clamp-1'>{blog.title}</span>
        </nav>

        <article className='bg-white rounded-xl border border-black/5 shadow-sm overflow-hidden'>
          {blog.image ? (
            <div className='relative h-[280px] md:h-[420px] w-full overflow-hidden bg-gray-100'>
              <img src={blog.image} alt={blog.title} className='w-full h-full object-cover' />
              <div className='absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent'></div>
              <div className='absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white'>
                <span className='text-[11px] font-medium px-2 py-1 rounded bg-primary text-white uppercase tracking-wide inline-block mb-3'>
                  {blog.category || 'General'}
                </span>
                <h1 className='text-[26px] md:text-[36px] font-bold leading-tight mb-3 line-clamp-2'>{blog.title}</h1>
                <div className='flex flex-wrap items-center gap-4 text-xs text-gray-200'>
                  <span className='flex items-center gap-1'><IoMdCalendar className='text-[14px]' /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                  <span className='flex items-center gap-1'><IoMdTime className='text-[14px]' /> {readTime}</span>
                  <span className='flex items-center gap-1'><IoMdPerson className='text-[14px]' /> {blog.author}</span>
                  <span className='flex items-center gap-1'><IoMdEye className='text-[14px]' /> {blog.views || 0} views</span>
                </div>
              </div>
            </div>
          ) : (
            <div className='p-6 md:p-8 border-b border-black/5'>
              <span className='text-[11px] font-medium px-2 py-1 rounded bg-primary text-white uppercase tracking-wide inline-block mb-3'>
                {blog.category || 'General'}
              </span>
              <h1 className='text-[26px] md:text-[36px] font-bold leading-tight text-black mb-3'>{blog.title}</h1>
              {meta}
            </div>
          )}

          <div className='blog-content px-6 md:px-10 py-10'>
            <div dangerouslySetInnerHTML={{ __html: blog.content }} />
          </div>

          <div className='px-6 md:px-10 py-5 border-t border-black/5 flex items-center justify-between'>
            <Link to='/blog' className='text-primary hover:underline font-medium text-sm'>
              ← Back to Blog
            </Link>
            <span className='text-xs text-gray-400'>Written by {blog.author}</span>
          </div>
        </article>
      </div>
    </section>
  )
}

export default BlogDetail
