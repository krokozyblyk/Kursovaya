import React, { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import './ImageUpload.css'

export default function ImageUpload({ images, onImagesChange, maxImages = 5 }) {
  const toast = useToast()
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (files) => {
    const validFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024 // 5MB
    )

    if (validFiles.length === 0) {
      toast.error('Пожалуйста, выберите изображения (JPG, PNG) до 5 МБ')
      return
    }

    const newImages = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      isNew: true
    }))

    onImagesChange([...(images || []), ...newImages].slice(0, maxImages))
  }

  const removeImage = (index) => {
    const newImages = [...images]
    if (newImages[index].isNew) {
      URL.revokeObjectURL(newImages[index].preview)
    }
    newImages.splice(index, 1)
    onImagesChange(newImages)
  }

  const onButtonClick = () => {
    inputRef.current.click()
  }

  return (
    <div className="image-upload">
      <div 
        className={`image-upload__dropzone ${dragActive ? 'image-upload__dropzone--active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleChange}
          style={{ display: 'none' }}
        />
        <button 
          className="image-upload__button"
          onClick={onButtonClick}
          disabled={images?.length >= maxImages}
        >
          <Upload size={24} />
          <span>
            {images?.length >= maxImages 
              ? 'Максимум изображений' 
              : 'Перетащите изображения или нажмите для выбора'}
          </span>
        </button>
      </div>

      {images && images.length > 0 && (
        <div className="image-upload__preview">
          {images.map((image, index) => (
            <div key={index} className="image-upload__item">
              <img 
                src={image.preview || image.photo_url} 
                alt={`Preview ${index + 1}`} 
                className="image-upload__image"
              />
              <button 
                className="image-upload__remove"
                onClick={() => removeImage(index)}
              >
                <X size={16} />
              </button>
              {index === 0 && (
                <div className="image-upload__badge">Главное</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
