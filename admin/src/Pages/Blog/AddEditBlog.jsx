import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchDataFromApi, postData, editData } from '../../utils/api'
import { MyContext } from '../../App'
import { IoMdClose } from "react-icons/io"
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

const AddEditBlog = ({ onClose }) => {
  const context = useContext(MyContext)
  const { blogId } = useParams()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    image: '',
    author: 'Admin',
    status: 'published',
    category: 'General'
  })
  const [isEdit, setIsEdit] = useState(false)

  useEffect(() => {
    if (blogId) {
      setIsEdit(true)
      loadBlog(blogId)
    }
  }, [blogId])

  const loadBlog = async (id) => {
    setLoading(true)
    const res = await fetchDataFromApi(`/api/blog/admin/all`, { page: 1, limit: 100 })
    if (res?.success) {
      const blog = (res.data || []).find(b => b._id === id)
      if (blog) {
        setForm({
          title: blog.title || '',
          excerpt: blog.excerpt || '',
          content: blog.content || '',
          image: blog.image || '',
          author: blog.author || 'Admin',
          status: blog.status || 'published',
          category: blog.category || 'General'
        })
      }
    }
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.excerpt || !form.content) {
      context.openAlertBox({ type: 'error', msg: 'Title, excerpt, and content are required' })
      return
    }
    setSaving(true)
    const url = isEdit ? `/api/blog/admin/update/${blogId}` : '/api/blog/admin/create'
    const fn = isEdit ? editData : postData
    const res = await fn(url, form)
    if (res?.success) {
      context.openAlertBox({ type: 'success', msg: isEdit ? 'Blog updated successfully' : 'Blog created successfully' })
      onClose()
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Failed to save blog' })
    }
    setSaving(false)
  }

  if (loading) return null

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm'>
      <div className='bg-white dark:bg-slate-900 dark:text-slate-100 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-[rgba(0,0,0,0.1)] dark:border-slate-700'>
        <div className='flex items-center justify-between p-6 border-b border-[rgba(0,0,0,0.1)] dark:border-slate-700'>
          <h2 className='text-lg font-bold'>{isEdit ? 'Edit Blog Post' : 'Add New Blog Post'}</h2>
          <button onClick={onClose} className='hover:opacity-70 transition-opacity'>
            <IoMdClose className='text-[20px]' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='flex-1 overflow-y-auto p-6 space-y-5'>
          <div className='grid md:grid-cols-2 gap-5'>
            <div>
              <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Title *</label>
              <input
                type='text'
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className='w-full h-[40px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
              />
            </div>
            <div>
              <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Category</label>
              <input
                type='text'
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder='General'
                className='w-full h-[40px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
              />
            </div>
          </div>

          <div className='grid md:grid-cols-2 gap-5'>
            <div>
              <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Author</label>
              <input
                type='text'
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className='w-full h-[40px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
              />
            </div>
            <div>
              <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className='w-full h-[40px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
              >
                <option value='published'>Published</option>
                <option value='draft'>Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Excerpt *</label>
            <textarea
              rows={3}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className='w-full h-[48px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
            />
          </div>

          <div>
            <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Content *</label>
            <textarea
              rows={8}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className='w-full h-[120px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
            />
          </div>

          <div>
            <label className='block text-[13px] font-medium mb-2 text-gray-700 dark:text-slate-300'>Image URL</label>
            <input
              type='text'
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder='/images/blog-1.svg'
              className='w-full h-[40px] border border-[rgba(0,0,0,0.2)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm dark:text-white'
            />
          </div>

          <div className='flex justify-end gap-3 pt-4 border-t border-[rgba(0,0,0,0.1)] dark:border-slate-700'>
            <Button type='button' onClick={onClose} className='text-gray-600 dark:text-slate-300 hover:bg-[#f3f4f6] dark:hover:bg-slate-800 rounded-md px-4 py-2 text-sm'>Cancel</Button>
            <Button type='submit' disabled={saving} className='btn-blue btn-lg'>
              {saving ? <><CircularProgress size={16} color='inherit' className='mr-2' />Saving…</> : isEdit ? 'Update Blog' : 'Create Blog'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddEditBlog
