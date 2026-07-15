import { useState } from 'react'
import { Image, Card, Radio, Space, Empty, Spin } from 'antd'
import type { ImageTemplate } from '../../types'
import './ImageGallery.css'

interface ImageGalleryProps {
  images: Array<{
    templateId: string
    templateName: string
    image: string
  }>
  loading?: boolean
  onTemplateChange?: (templateId: string) => void
  selectedTemplateId?: string
}

export default function ImageGallery({
  images,
  loading = false,
  onTemplateChange,
  selectedTemplateId
}: ImageGalleryProps) {
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewImage, setPreviewImage] = useState('')

  if (loading) {
    return (
      <div className="image-gallery-loading">
        <Spin size="large" tip="正在生成图片..." />
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <div className="image-gallery-empty">
        <Empty
          description="暂无生成结果"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    )
  }

  const handlePreview = (image: string) => {
    setPreviewImage(image)
    setPreviewVisible(true)
  }

  return (
    <div className="image-gallery">
      <div className="gallery-grid">
        {images.map((item) => (
          <Card
            key={item.templateId}
            className={`gallery-card ${selectedTemplateId === item.templateId ? 'selected' : ''}`}
            hoverable
            cover={
              <div className="card-cover">
                <Image
                  src={item.image}
                  alt={item.templateName}
                  preview={false}
                  onClick={() => handlePreview(item.image)}
                />
              </div>
            }
            onClick={() => onTemplateChange?.(item.templateId)}
          >
            <Card.Meta
              title={item.templateName}
              description={
                <Radio
                  checked={selectedTemplateId === item.templateId}
                  onChange={() => onTemplateChange?.(item.templateId)}
                >
                  选择此模板
                </Radio>
              }
            />
          </Card>
        ))}
      </div>

      {/* 图片预览 */}
      <Image
        style={{ display: 'none' }}
        preview={{
          visible: previewVisible,
          src: previewImage,
          onVisibleChange: setPreviewVisible
        }}
      />
    </div>
  )
}
