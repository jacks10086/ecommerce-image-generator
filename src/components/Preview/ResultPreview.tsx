import { useState, useEffect } from 'react'
import { Button, Space, message, Empty } from 'antd'
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons'
import ImageGallery from './ImageGallery'
import TextEditor from './TextEditor'
import { useProductStore } from '../../stores/productStore'
import { composeImages } from '../../utils/imageComposer'
import { generateText } from '../../utils/textGenerator'
import { getTemplateList } from '../../templates/imageTemplates'
import type { GeneratedResult } from '../../types'
import './ResultPreview.css'

export default function ResultPreview() {
  const products = useProductStore((state) => state.products)
  const currentProductId = useProductStore((state) => state.currentProductId)
  const generatedResults = useProductStore((state) => state.generatedResults)
  const setGeneratedResult = useProductStore((state) => state.setGeneratedResult)

  const [loading, setLoading] = useState(false)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>()

  // 获取当前商品（优先使用选中的，否则使用第一个）
  const currentProduct = currentProductId
    ? products.find(p => p.id === currentProductId)
    : products[0]
  const currentResult = currentProduct ? generatedResults[currentProduct.id] : null

  // 当商品变化时，自动生成结果
  useEffect(() => {
    if (currentProduct && !currentResult) {
      handleGenerate()
    }
  }, [currentProduct?.id])

  const handleGenerate = async () => {
    if (!currentProduct) {
      message.warning('请先添加商品')
      return
    }

    setLoading(true)
    try {
      // 清除旧的生成结果，强制重新生成
      setGeneratedResult(currentProduct.id, undefined as any)

      // 生成图片
      const templateIds = getTemplateList().map(t => t.id)
      const images = await composeImages(currentProduct, templateIds)

      // 生成文案
      const { titles, sellingPoints } = generateText(currentProduct)

      // 保存结果
      const result: GeneratedResult = {
        productId: currentProduct.id,
        mainImages: images.map(img => ({
          template: getTemplateList().find(t => t.id === img.templateId)?.name || img.templateId,
          templateId: img.templateId,
          image: img.image
        })),
        titles,
        sellingPoints,
        generatedAt: Date.now()
      }

      setGeneratedResult(currentProduct.id, result)
      setSelectedTemplateId(images[0]?.templateId)
      message.success('生成成功！')
    } catch (error) {
      console.error('生成失败:', error)
      message.error('生成失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const handleExportImage = () => {
    if (!currentResult || !selectedTemplateId) {
      message.warning('请先选择模板')
      return
    }

    const selectedImage = currentResult.mainImages.find(
      img => img.templateId === selectedTemplateId
    )

    if (!selectedImage) return

    // 创建下载链接
    const link = document.createElement('a')
    link.href = selectedImage.image
    link.download = `${currentProduct?.name}_${selectedImage.template}.png`
    link.click()

    message.success('图片已下载')
  }

  const handleExportAll = () => {
    if (!currentResult) return

    currentResult.mainImages.forEach((img, index) => {
      setTimeout(() => {
        const link = document.createElement('a')
        link.href = img.image
        link.download = `${currentProduct?.name}_${img.template}.png`
        link.click()
      }, index * 500) // 延迟下载，避免浏览器阻止
    })

    message.success('正在下载全部图片...')
  }

  if (products.length === 0) {
    return (
      <div className="result-preview">
        <div className="preview-content">
          <Empty
            description="暂无商品数据，请先添加商品"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="result-preview">
      <div className="preview-header">
        <h2>🎨 生成结果预览</h2>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={handleGenerate}
            loading={loading}
          >
            重新生成
          </Button>
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={handleExportImage}
            disabled={!selectedTemplateId}
          >
            导出图片
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExportAll}
            disabled={!currentResult}
          >
            导出全部
          </Button>
        </Space>
      </div>

      {currentProduct && (
        <div className="current-product-info">
          当前商品：<strong>{currentProduct.name}</strong>
          {products.length > 1 && (
            <span style={{ color: '#8c8c8c', marginLeft: 8 }}>
              (点击左侧商品可切换)
            </span>
          )}
        </div>
      )}

      <div className="preview-content">
        {currentResult ? (
          <>
            <ImageGallery
              images={currentResult.mainImages}
              loading={loading}
              selectedTemplateId={selectedTemplateId}
              onTemplateChange={setSelectedTemplateId}
            />

            <TextEditor
              titles={currentResult.titles}
              sellingPoints={currentResult.sellingPoints}
            />
          </>
        ) : (
          <Empty
            description="点击「批量生成草稿」按钮开始生成"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </div>
    </div>
  )
}
