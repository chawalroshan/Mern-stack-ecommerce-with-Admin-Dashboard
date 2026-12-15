import React, { useState } from 'react';
import { FaRegImages } from "react-icons/fa6";
import { uploadImages } from '../../utils/api.js';
import { IMAGE_SOURCE_ERROR, isImageSource, normalizeImageSource } from '../../utils/imageSource.js';

/**
 * Image picker for the admin panel.
 *
 * Two ways in: drop/click to upload a file (which is stored on Cloudinary), or
 * paste an image URL — useful for the SVG artwork shipped with the storefront
 * (`/images/product-bags.svg`) or a photo that already lives on a CDN.
 *
 * `onChange` always receives an array of image strings, either way.
 */
const UploadBox = ({ url, multiple = false, onChange, label = 'Upload Image' }) => {
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const [urlError, setUrlError] = useState('');

  const emit = (images) => {
    if (typeof onChange === 'function') {
      onChange(images);
    }
  };

  const onChangeFile = async (e) => {
    try {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const formData = new FormData();
      setUploading(true);

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (
          file.type === "image/jpeg" ||
          file.type === "image/png" ||
          file.type === "image/jpg" ||
          file.type === "image/webp"
        ) {
          const previewUrl = URL.createObjectURL(file);
          setPreviews((prev) => [...prev, previewUrl]);
          formData.append("images", file);
        }
      }

      if (!url) {
        throw new Error("Upload URL is required!");
      }

      const response = await uploadImages(url, formData, true);

      const uploadedImages = (response?.images || []).map(img => {
        if (typeof img === "string") return img;
        if (img.url) return img.url;
        return "";
      });

      emit(uploadedImages);
      setPreviews(uploadedImages);
      setUploading(false);
    } catch (error) {
      console.error("Image upload failed:", error);
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    const candidate = normalizeImageSource(urlValue);

    if (!isImageSource(candidate)) {
      setUrlError(IMAGE_SOURCE_ERROR);
      return;
    }

    setUrlError('');
    setUrlValue('');
    setPreviews((prev) => (multiple ? [...prev, candidate] : [candidate]));
    emit([candidate]);
  };

  const onUrlKeyDown = (event) => {
    if (event.key === 'Enter') {
      // The picker usually sits inside a <form>; Enter must not submit it.
      event.preventDefault();
      addImageUrl();
    }
  };

  return (
    <div className='w-full'>
      <div className="uploadbox p-3 rounded-md overflow-hidden border border-dashed border-[rgba(0,0,0,0.3)] h-[150px] w-[100%] bg-gray-100 cursor-pointer hover:bg-gray-200 flex items-center justify-center flex-col relative">
        {uploading ? (
          <p className="text-sm text-gray-500">Uploading...</p>
        ) : previews.length > 0 ? (
          <img
            src={previews[0]}
            alt="Preview"
            className="w-full h-full object-cover rounded-md"
          />
        ) : (
          <>
            <FaRegImages className="text-[40px] opacity-40 pointer-events-none" />
            <h4 className="text-[14px] pointer-events-none mt-1">
              {label}
            </h4>
          </>
        )}

        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
          onChange={onChangeFile}
        />
      </div>

      <div className="flex items-center gap-2 mt-2">
        <input
          type="text"
          value={urlValue}
          onChange={(e) => {
            setUrlValue(e.target.value);
            if (urlError) setUrlError('');
          }}
          onKeyDown={onUrlKeyDown}
          placeholder="or paste an image URL"
          aria-label="Image URL"
          className="h-[34px] w-full min-w-0 rounded border border-[rgba(0,0,0,0.2)] bg-white px-2 text-[13px] outline-none focus:border-primary"
        />
        <button
          type="button"
          onClick={addImageUrl}
          disabled={!urlValue.trim()}
          className="h-[34px] shrink-0 rounded btn-blue px-3 text-[13px] font-medium disabled:opacity-50"
        >
          Add
        </button>
      </div>

      {urlError && (
        <p className="mt-1 text-[12px] text-red-600">{urlError}</p>
      )}
    </div>
  );
};

export default UploadBox;
