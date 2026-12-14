import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchDataFromApi, deleteData, editData } from '../../utils/api'
import { FaPlus, FaRegEye } from 'react-icons/fa'
import { FiEdit } from 'react-icons/fi'
import { FaRegTrashCan } from 'react-icons/fa6'
import { IoMdSearch } from 'react-icons/io'
import Button from '@mui/material/Button'
import toast from 'react-hot-toast'

const STATUS_STYLES = {
  published: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20',
  draft: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20'
}

const BlogList = () => {
  const navigate = useNavigate()
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    fetchBlogs()
  }, [])

  const fetchBlogs = async () => {
    setLoading(true)
    const res = await fetchDataFromApi('/api/blog/admin/all', { page: 1, limit: 100 })
    if (res?.success) {
      setBlogs(res.data || [])
    } else {
      toast.error(res?.message || 'Failed to load blogs')
    }
    setLoading(false)
  }

  const filteredBlogs = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return blogs
    return blogs.filter((blog) =>
      [blog.title, blog.category, blog.author, blog.slug]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    )
  }, [blogs, search])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return
    setBusyId(id)
    const res = await deleteData(`/api/blog/admin/delete/${id}`)
    if (res?.success) {
      toast.success('Blog deleted successfully')
      setBlogs((prev) => prev.filter((b) => b._id !== id))
    } else {
      toast.error(res?.message || 'Failed to delete blog')
    }
    setBusyId(null)
  }

  const toggleStatus = async (blog) => {
    const newStatus = blog.status === 'published' ? 'draft' : 'published'
    setBusyId(blog._id)
    const res = await editData(`/api/blog/admin/update/${blog._id}`, { status: newStatus })
    if (res?.success) {
      toast.success(`Blog ${newStatus === 'published' ? 'published' : 'moved to draft'}`)
      setBlogs((prev) => prev.map((b) => (b._id === blog._id ? { ...b, status: newStatus } : b)))
    } else {
      toast.error(res?.message || 'Failed to update status')
    }
    setBusyId(null)
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>Blog Posts</h1>
          <p className='mt-1 text-sm text-gray-500 dark:text-slate-400'>
            {blogs.length} {blogs.length === 1 ? 'post' : 'posts'} · publish, edit or remove storefront articles
          </p>
        </div>
        <Button
          onClick={() => navigate('/blog/add')}
          className='btn-blue btn-lg !normal-case !rounded-lg !px-5 !py-2 flex items-center gap-2'
        >
          <FaPlus className='text-[13px]' /> Add Blog Post
        </Button>
      </div>

      {/* Card */}
      <div className='rounded-xl border border-black/10 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900'>
        <div className='flex flex-col gap-3 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700'>
          <div className='relative w-full sm:max-w-xs'>
            <IoMdSearch className='pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-gray-400' />
            <input
              type='text'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder='Search by title, category or author…'
              className='h-10 w-full rounded-lg border border-black/10 bg-white pl-9 pr-3 text-sm text-gray-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500'
            />
          </div>
          <button
            onClick={fetchBlogs}
            className='text-sm font-medium text-primary hover:underline'
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className='space-y-3 p-6'>
            {[0, 1, 2].map((i) => (
              <div key={i} className='h-14 animate-pulse rounded-lg bg-gray-100 dark:bg-slate-800' />
            ))}
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className='px-6 py-16 text-center'>
            <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary'>
              <FaRegEye className='text-[20px]' />
            </div>
            <p className='font-medium text-gray-800 dark:text-slate-200'>
              {search ? 'No posts match your search' : 'No blog posts yet'}
            </p>
            <p className='mt-1 text-sm text-gray-500 dark:text-slate-400'>
              {search ? 'Try a different keyword.' : 'Create your first article to show it on the storefront.'}
            </p>
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[720px] text-left'>
              <thead>
                <tr className='border-b border-black/10 text-[12px] uppercase tracking-wide text-gray-500 dark:border-slate-700 dark:text-slate-400'>
                  <th className='px-4 py-3 font-semibold'>Post</th>
                  <th className='px-4 py-3 font-semibold'>Category</th>
                  <th className='px-4 py-3 font-semibold'>Status</th>
                  <th className='px-4 py-3 font-semibold'>Author</th>
                  <th className='px-4 py-3 font-semibold'>Views</th>
                  <th className='px-4 py-3 text-right font-semibold'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBlogs.map((blog) => (
                  <tr
                    key={blog._id}
                    className='border-b border-black/5 transition-colors last:border-0 hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  >
                    <td className='px-4 py-4'>
                      <div className='flex items-center gap-3'>
                        <img
                          src={blog.image || '/images/blog-1.svg'}
                          alt={blog.title}
                          className='h-12 w-16 shrink-0 rounded-lg border border-black/5 object-cover dark:border-slate-700'
                          onError={(e) => { e.target.src = '/images/blog-1.svg' }}
                        />
                        <div className='min-w-0'>
                          <p className='truncate font-semibold text-gray-900 dark:text-slate-100'>{blog.title}</p>
                          <p className='mt-0.5 truncate text-[12px] text-gray-500 dark:text-slate-400'>
                            /{blog.slug} · {new Date(blog.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className='px-4 py-4'>
                      <span className='rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary'>
                        {blog.category || 'General'}
                      </span>
                    </td>
                    <td className='px-4 py-4'>
                      <div className='flex items-center gap-2'>
                        <span className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[blog.status] || STATUS_STYLES.draft}`}>
                          {blog.status}
                        </span>
                        <button
                          onClick={() => toggleStatus(blog)}
                          disabled={busyId === blog._id}
                          className='text-[12px] font-medium text-gray-500 hover:text-primary hover:underline disabled:opacity-50 dark:text-slate-400'
                        >
                          {blog.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                      </div>
                    </td>
                    <td className='px-4 py-4 text-sm text-gray-600 dark:text-slate-300'>{blog.author}</td>
                    <td className='px-4 py-4 text-sm text-gray-600 dark:text-slate-300'>{blog.views || 0}</td>
                    <td className='px-4 py-4'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <button
                          onClick={() => navigate(`/blog/edit/${blog._id}`)}
                          title='Edit post'
                          className='flex h-8 w-8 items-center justify-center rounded-lg text-gray-600 transition hover:bg-primary/10 hover:text-primary dark:text-slate-300'
                        >
                          <FiEdit className='text-[16px]' />
                        </button>
                        <button
                          onClick={() => handleDelete(blog._id)}
                          disabled={busyId === blog._id}
                          title='Delete post'
                          className='flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-500/10'
                        >
                          <FaRegTrashCan className='text-[16px]' />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default BlogList
