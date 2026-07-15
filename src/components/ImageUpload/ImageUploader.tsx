import { useState, useRef } from 'react'
import { Upload, message, Image } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import type { UploadFile, UploadProps } from 'antd/es/upload/interface'
import './ImageUploader.css'

interface ImageUploaderProps {
  value?: string[]
  onChange?: (images: string[]) => void
  maxCount?: number
  label?: string
}

export default function ImageUploader({
  value = [],
  onChange,
  maxCount = 5,
  label = '商品图片'
}: ImageUploaderProps) {
  const [fileList, setFileList] = useState<UploadFile[]>(
    value.map((img, index) => ({
      uid: `-${index}`,
      name: `image-${index}.png`,
      status: 'done' as const,
      url: img,
      thumbUrl: img
    }))
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (error) => reject(error)
    })
  }

  const handleChange: UploadProps['onChange'] = async ({ fileList: newFileList }) => {
    // 处理新上传的文件
    const processedFiles = await Promise.all(
      newFileList.map(async (file) => {
        if (file.originFileObj && !file.url) {
          try {
            const base64 = await getBase64(file.originFileObj)
            return {
              ...file,
              url: base64,
              thumbUrl: base64
            }
          } catch (error) {
            console.error('图片转换失败:', error)
            return file
          }
        }
        return file
      })
    )

    setFileList(processedFiles)

    // 提取 base64 图片数据
    const images = processedFiles
      .filter(file => file.url || file.thumbUrl)
      .map(file => file.url || file.thumbUrl as string)

    onChange?.(images)
  }

  const handleRemove = (uid: string) => {
    const newFileList = fileList.filter(file => file.uid !== uid)
    setFileList(newFileList)
    const images = newFileList
      .filter(file => file.url || file.thumbUrl)
      .map(file => file.url || file.thumbUrl as string)
    onChange?.(images)
  }

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>上传</div>
    </button>
  )

  return (
    <div className="image-uploader">
      <label className="uploader-label">{label}</label>
      <Upload
        listType="picture-card"
        fileList={fileList}
        onChange={handleChange}
        beforeUpload={() => false} // 阻止自动上传
        maxCount={maxCount}
        accept="image/*"
        showUploadList={{
          showPreviewIcon: true,
          showRemoveIcon: true
        }}
      >
        {fileList.length >= maxCount ? null : uploadButton}
      </Upload>
      <p className="uploader-tip">
        支持 JPG、PNG 格式，最多 {maxCount} 张图片
      </p>
    </div>
  )
}
