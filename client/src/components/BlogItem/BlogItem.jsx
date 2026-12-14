import React from 'react'
import { IoMdTime } from "react-icons/io"
import { Link } from 'react-router-dom'
import { IoIosArrowForward } from "react-icons/io"

const BlogItem = (props) => {
  const { title, excerpt, image, date, slug } = props

  return (
    <div className='blogItem group h-full'>
      <div className='imageWrapper w-full overflow-hidden rounded-lg cursor-pointer relative bg-gray-100'>
        <img
          src={image || '/images/blog-1.svg'}
          className='w-full h-[190px] object-cover transition-transform duration-300 group-hover:scale-105'
          alt={title || 'Blog'}
        />
        <span className='flex items-center gap-1 text-white absolute bottom-[12px] right-[12px] z-10 bg-primary rounded-md px-2 py-1 text-[11px] font-[500]'>
          <IoMdTime className='text-[13px]' /> {date}
        </span>
      </div>

      <div className='info py-4'>
        <h2 className='text-[15px] font-[600] mb-1.5 line-clamp-2'>
          <Link to={`/blog/${slug}`} className='link'>
            {title}
          </Link>
        </h2>
        <p className='text-[13px] font-[400] text-gray-600 mb-3 line-clamp-2'>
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
