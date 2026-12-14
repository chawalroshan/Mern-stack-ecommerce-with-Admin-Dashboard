import React, { useContext, useEffect, useState } from 'react'
import { fetchDataFromApi, deleteData, editData } from '../../utils/api'
import { MyContext } from '../../App'
import { IoTrashBin, IoEdit, IoMdArrowDropdown, IoMdArrowDropup } from "react-icons/io"
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'

const STATUS_COLORS = {
    published: 'text-green-600 bg-green-50',
    draft: 'text-orange-600 bg-orange-50'
}

const BlogList = () => {
  const context = useContext(MyContext)
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    fetchBlogs()
  }, [])

  const fetchBlogs = async () => {
    setLoading(true)
    const res = await fetchDataFromApi('/api/blog/admin/all', { page: 1, limit: 100 })
    if (res?.success) {
      setBlogs(res.data || [])
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Failed to load blogs' })
    }
    setLoading(false)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return
    const res = await deleteData(`/api/blog/admin/delete/${id}`)
    if (res?.success) {
      context.openAlertBox({ type: 'success', msg: 'Blog deleted successfully' })
      setBlogs(blogs.filter(b => b._id !== id))
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Failed to delete blog' })
    }
  }

  const toggleStatus = async (blog) => {
    const newStatus = blog.status === 'published' ? 'draft' : 'published'
    const res = await editData(`/api/blog/admin/update/${blog._id}`, { status: newStatus })
    if (res?.success) {
      context.openAlertBox({ type: 'success', msg: `Blog ${newStatus} successfully` })
      setBlogs(blogs.map(b => b._id === blog._id ? { ...b, status: newStatus } : b))
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Failed to update status' })
    }
  }

  if (loading) return (
    <div className='py-16 text-center text-sm text-gray-500 dark:text-slate-400'>Loading blogs…</div>
  )

  return (
    <div className='card bg-white dark:bg-slate-900 dark:text-slate-100 shadow-md p-6 rounded-md'>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h2 className='text-[20px] font-bold'>Blog Management</h2>
          <p className='text-sm opacity-70'>Manage blog posts for the storefront</p>
        </div>
        <Button onClick={() => context.setIsOpenFullScreenPanel({ open: true, model: 'Add New Blog' })}
          className='btn-blue btn-lg'>
          Add Blog Post
        </Button>
      </div>

      {blogs.length === 0 ? (
        <div className='py-10 text-center'>
          <p className='text-gray-500'>No blog posts yet. Add your first blog post!</p>
        </div>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-left border-collapse'>
            <thead>
              <tr className='border-b border-[rgba(0,0,0,0.1)] dark:border-slate-700'>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Title</th>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Category</th>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Status</th>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Author</th>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Views</th>
                <th className='py-3 px-4 text-[13px] font-medium text-gray-600 dark:text-slate-300'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.map((blog) => (
                <tr key={blog._id} className='border-b border-[rgba(0,0,0,0.05)] dark:border-slate-800 hover:bg-[#fafafa] dark:hover:bg-slate-800 transition-colors'>
                  <td className='py-4 px-4'>
                    <div className='font-medium text-gray-800 dark:text-slate-200'>{blog.title}</div>
                    <div className='text-[11px] text-gray-500 dark:text-slate-400 mt-1'>{new Date(blog.createdAt).toLocaleDateString()}</div>
                  </td>
                  <td className='py-4 px-4'>
                    <span className='text-[11px] font-medium px-2 py-1 rounded bg-[rgba(0,0,0,0.1)] dark:bg-slate-800 text-gray-600 dark:text-slate-300 capitalize'>{blog.category}</span>
                  </td>
                  <td className='py-4 px-4'>
                    <span className={`text-[11px] font-medium px-2 py-1 rounded ${STATUS_COLORS[blog.status] || STATUS_COLORS.draft} capitalize`}>
                      {blog.status}
                    </span>
                    <button onClick={() => toggleStatus(blog)} className='ml-2 text-[12px] hover:underline'>
                      {blog.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                  </td>
                  <td className='py-4 px-4 text-gray-600 dark:text-slate-300'>{blog.author}</td>
                  <td className='py-4 px-4 text-gray-600 dark:text-slate-300'>{blog.views || 0}</td>
                  <td className='py-4 px-4 flex items-center gap-2'>
                    <Button
                      size='small'
                      onClick={() => context.setIsOpenFullScreenPanel({
                        open: true,
                        model: 'Edit Blog',
                        blogId: blog._id
                      })}
                      className='text-primary hover:bg-primary hover:text-white transition-colors'
                    >
                      <IoEdit className='text-[16px]' />
                    </Button>
                    <Button
                      size='small'
                      onClick={() => handleDelete(blog._id)}
                      className='text-red-600 hover:bg-red-50 transition-colors'
                    >
                      <IoTrashBin className='text-[16px]' />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default BlogList
