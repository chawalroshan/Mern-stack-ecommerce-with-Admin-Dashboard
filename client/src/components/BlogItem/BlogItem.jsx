import React from 'react'
import { IoMdTime } from "react-icons/io"
import { Link } from 'react-router-dom'
import { IoIosArrowForward } from "react-icons/io"

const BlogItem = (props) => {
  const { title, excerpt, image, date, slug } = props

  return (
    <div className='blogItem group'>
      <div className='imageWrapper w-full overflow-hidden rounded-md cursor-pointer relative'>
        <img
          src={image || '/images/blog-1.svg'}
          className='w-full transition-all group-hover:scale-105'
          alt={title || 'Blog'}
        />
        <span className='flex items-center justify-center !text-white absolute bottom-[15px] right-[15px] z-50 bg-primary rounded-md p-1 text-[12px] font-[500]'>
          <IoMdTime className='text-[16px] gap-2' /> {date}
        </span>
      </div>

      <div className='info py-4'>
        <h2 className='text-[15px] font-[600]'>
          <Link to={`/blog/${slug}`} className='link'>
            {title}
          </Link>
        </h2>
        <p className='text-[13px] font-[400] text-gray-600 dark:text-slate-400 mb-3'>
          {excerpt}
        </p>
        <Link to={`/blog/${slug}`} className='link font-[500] text-[14px] flex items-center gap-1'>
          Read More <IoIosArrowForward />
        </Link>
      </div>

    </div>
  )
}

export default BlogItem
