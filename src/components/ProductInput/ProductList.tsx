import { useState } from 'react'
import { List, Card, Tag, Button, Space, Popconfirm, Empty, Image, Badge } from 'antd'
import { EditOutlined, DeleteOutlined, PictureOutlined } from '@ant-design/icons'
import { useProductStore } from '../../stores/productStore'
import type { Product } from '../../types'
import './ProductList.css'

interface ProductListProps {
  onEdit?: (product: Product) => void
}

export default function ProductList({ onEdit }: ProductListProps) {
  const products = useProductStore((state) => state.products)
  const deleteProduct = useProductStore((state) => state.deleteProduct)
  const setCurrentProduct = useProductStore((state) => state.setCurrentProduct)

  const handleEdit = (product: Product) => {
    setCurrentProduct(product.id)
    onEdit?.(product)
  }

  const handleDelete = (id: string) => {
    deleteProduct(id)
  }

  if (products.length === 0) {
    return (
      <div className="product-list-empty">
        <Empty
          description="暂无商品数据"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    )
  }

  return (
    <div className="product-list">
      <div className="list-header">
        <Badge count={products.length} showZero color="#1890ff" />
        <span style={{ marginLeft: 8 }}>商品列表</span>
      </div>

      <List
        dataSource={products}
        renderItem={(product) => (
          <List.Item className="product-item">
            <Card
              size="small"
              className="product-card"
              actions={[
                <Button
                  key="edit"
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(product)}
                >
                  编辑
                </Button>,
                <Popconfirm
                  key="delete"
                  title="确定删除这个商品吗？"
                  onConfirm={() => handleDelete(product.id)}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button
                    type="text"
                    size="small"
                    danger
                    icon={<DeleteOutlined />}
                  >
                    删除
                  </Button>
                </Popconfirm>
              ]}
            >
              <Card.Meta
                title={
                  <div className="product-title">
                    <span className="product-name">{product.name}</span>
                    <Tag color="blue">{product.category}</Tag>
                  </div>
                }
                description={
                  <div className="product-info">
                    {product.brand && (
                      <div className="info-item">
                        <span className="label">品牌:</span>
                        <span>{product.brand}</span>
                      </div>
                    )}
                    {product.material && (
                      <div className="info-item">
                        <span className="label">材质:</span>
                        <span>{product.material}</span>
                      </div>
                    )}
                    {product.size && (
                      <div className="info-item">
                        <span className="label">尺寸:</span>
                        <span>{product.size}</span>
                      </div>
                    )}
                    {product.color && (
                      <div className="info-item">
                        <span className="label">颜色:</span>
                        <span>{product.color}</span>
                      </div>
                    )}
                    {product.images.length > 0 && (
                      <div className="info-item">
                        <PictureOutlined style={{ marginRight: 4 }} />
                        <span>{product.images.length} 张图片</span>
                      </div>
                    )}
                  </div>
                }
              />
            </Card>
          </List.Item>
        )}
      />
    </div>
  )
}
