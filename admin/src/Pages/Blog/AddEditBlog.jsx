import React, { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { fetchDataFromApi, postData, editData } from '../../utils/api'
import { IoMdArrowBack } from 'react-icons/io'
import { FiSave, FiImage } from 'react-icons/fi'
import Button from '@mui/material/Button'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  title: '',
  excerpt: '',
  content: '',
  image: '',
  author: 'Admin',
  status: 'published',
  category: 'General'
}

const fieldClass =
  'w-full rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500'

const labelClass = 'mb-1.5 block text-[13px] font-semibold text-gray-700 dark:text-slate-300'

const slugify = (value) =>
  value.toLowerCase().replace(/[^\w ]+/g, '').replace(/ +/g, '-')

const AddEditBlog = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    fetchDataFromApi(`/api/blog/admin/${id}`)
      .then((res) => {
        if (res?.success && res.data) {
          const blog = res.data
          setForm({
            title: blog.title || '',
            excerpt: blog.excerpt || '',
            content: blog.content || '',
            image: blog.image || '',
            author: blog.author || 'Admin',
            status: blog.status || 'published',
            category: blog.category || 'General'
          })
        } else {
          toast.error(res?.message || 'Could not load this blog post')
          navigate('/blog')
        }
      })
      .catch(() => {
        toast.error('Could not load this blog post')
        navigate('/blog')
      })
      .finally(() => setLoading(false))
  }, [id])

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      toast.error('Title, excerpt and content are required')
      return
    }

    setSaving(true)
    const url = isEdit ? `/api/blog/admin/update/${id}` : '/api/blog/admin/create'
    const res = isEdit ? await editData(url, form) : await postData(url, form)

    if (res?.success) {
      toast.success(isEdit ? 'Blog post updated' : 'Blog post created')
      navigate('/blog')
    } else {
      toast.error(res?.message || 'Failed to save blog post')
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        <div className='h-8 w-48 animate-pulse rounded bg-gray-200 dark:bg-slate-800' />
        <div className='h-96 animate-pulse rounded-xl bg-gray-100 dark:bg-slate-900' />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex items-center gap-3'>
          <button
            type='button'
            onClick={() => navigate('/blog')}
            className='flex h-9 w-9 items-center justify-center rounded-lg border border-black/10 bg-white text-gray-600 transition hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            aria-label='Back to blog posts'
          >
            <IoMdArrowBack />
          </button>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {isEdit ? 'Edit Blog Post' : 'Add Blog Post'}
            </h1>
            <p className='mt-0.5 text-sm text-gray-500 dark:text-slate-400'>
              {isEdit ? 'Update the article shown on the storefront.' : 'Write a new article for the storefront blog.'}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-3'>
          <Button
            type='button'
            onClick={() => navigate('/blog')}
            className='!normal-case !rounded-lg !px-4 !text-sm !text-gray-600 dark:!text-slate-300'
          >
            Cancel
          </Button>
          <Button
            type='submit'
            disabled={saving}
            className='btn-blue !normal-case !rounded-lg !px-5 !py-2 flex items-center gap-2'
          >
            <FiSave className='text-[15px]' />
            {saving ? 'Saving…' : isEdit ? 'Update Post' : 'Publish Post'}
          </Button>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Main content */}
        <div className='space-y-5 rounded-xl border border-black/10 bg-white p-6 shadow-sm lg:col-span-2 dark:border-slate-700 dark:bg-slate-900'>
          <div>
            <label className={labelClass} htmlFor='blog-title'>Title *</label>
            <input
              id='blog-title'
              type='text'
              value={form.title}
              onChange={update('title')}
              placeholder='e.g. Summer Fashion Trends 2026'
              className={fieldClass}
            />
            {form.title && (
              <p className='mt-1.5 text-[12px] text-gray-400 dark:text-slate-500'>
                Slug: <span className='font-mono text-gray-500 dark:text-slate-400'>/{slugify(form.title)}</span>
              </p>
            )}
          </div>

          <div>
            <label className={labelClass} htmlFor='blog-excerpt'>Excerpt *</label>
            <textarea
              id='blog-excerpt'
              rows={3}
              value={form.excerpt}
              onChange={update('excerpt')}
              placeholder='A short summary shown on the blog cards.'
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor='blog-content'>Content *</label>
            <textarea
              id='blog-content'
              rows={14}
              value={form.content}
              onChange={update('content')}
              placeholder='Write the article. Basic HTML like <p> and <strong> is supported.'
              className={`${fieldClass} resize-y font-mono text-[13px] leading-6`}
            />
            <p className='mt-1.5 text-[12px] text-gray-400 dark:text-slate-500'>
              HTML is rendered on the storefront. Keep it simple — paragraphs, headings, lists, links.
            </p>
          </div>
        </div>

        {/* Sidebar settings */}
        <div className='space-y-5'>
          <div className='rounded-xl border border-black/10 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900'>
            <h2 className='mb-4 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400'>
              Publish settings
            </h2>

            <div className='space-y-4'>
              <div>
                <label className={labelClass} htmlFor='blog-status'>Status</label>
                <select id='blog-status' value={form.status} onChange={update('status')} className={fieldClass}>
                  <option value='published'>Published</option>
                  <option value='draft'>Draft</option>
                </select>
                <p className='mt-1.5 text-[12px] text-gray-400 dark:text-slate-500'>
                  Drafts stay hidden from the storefront.
                </p>
              </div>

              <div>
                <label className={labelClass} htmlFor='blog-category'>Category</label>
                <input
                  id='blog-category'
                  type='text'
                  value={form.category}
                  onChange={update('category')}
                  placeholder='General'
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor='blog-author'>Author</label>
                <input
                  id='blog-author'
                  type='text'
                  value={form.author}
                  onChange={update('author')}
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          <div className='rounded-xl border border-black/10 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900'>
            <h2 className='mb-4 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400'>
              Featured image
            </h2>

            <div className='mb-4 flex h-40 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-gray-50 dark:border-slate-700 dark:bg-slate-800'>
              {form.image ? (
                <img
                  src={form.image}
                  alt='Blog cover preview'
                  className='h-full w-full object-cover'
                  onError={(e) => { e.target.style.display = 'none' }}
                  onLoad={(e) => { e.target.style.display = 'block' }}
                />
              ) : (
                <div className='flex flex-col items-center gap-2 text-gray-400 dark:text-slate-500'>
                  <FiImage className='text-[22px]' />
                  <span className='text-[12px]'>No image selected</span>
                </div>
              )}
            </div>

            <label className={labelClass} htmlFor='blog-image'>Image URL</label>
            <input
              id='blog-image'
              type='text'
              value={form.image}
              onChange={update('image')}
              placeholder='/images/blog-1.svg or https://…'
              className={fieldClass}
            />
            <p className='mt-1.5 text-[12px] text-gray-400 dark:text-slate-500'>
              Use a storefront path like <span className='font-mono'>/images/blog-1.svg</span> or an uploaded image URL.
            </p>
          </div>

          <Link to='/blog' className='block text-center text-sm font-medium text-primary hover:underline'>
            ← Back to all posts
          </Link>
        </div>
      </div>
    </form>
  )
}

export default AddEditBlog
