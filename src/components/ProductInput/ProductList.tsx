import { List, Card, Tag, Button, Popconfirm, Empty, Badge } from 'antd'
import { EditOutlined, DeleteOutlined, PictureOutlined } from '@ant-design/icons'
import { useProductStore } from '../../stores/productStore'
import type { Product } from '../../types'
import './ProductList.css'

interface ProductListProps {
  onEdit?: (product: Product) => void
}

export default function ProductList({ onEdit }: ProductListProps) {
  const products = useProductStore((state) => state.products)
  const currentProductId = useProductStore((state) => state.currentProductId)
  const deleteProduct = useProductStore((state) => state.deleteProduct)
  const setCurrentProduct = useProductStore((state) => state.setCurrentProduct)

  const handleCardClick = (product: Product) => {
    setCurrentProduct(product.id)
  }

  const handleEdit = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation() // 阻止事件冒泡
    setCurrentProduct(product.id)
    onEdit?.(product)
  }

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation() // 阻止事件冒泡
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
        renderItem={(product) => {
          const isSelected = currentProductId === product.id

          return (
            <List.Item className="product-item">
              <Card
                size="small"
                className={`product-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleCardClick(product)}
                hoverable
                actions={[
                  <Button
                    key="edit"
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={(e) => handleEdit(product, e)}
                  >
                    编辑
                  </Button>,
                  <Popconfirm
                    key="delete"
                    title="确定删除这个商品吗？"
                    onConfirm={(e) => handleDelete(product.id, e as any)}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => e.stopPropagation()}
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
                      <Tag color="blue" className="category-tag">{product.category}</Tag>
                    </div>
                  }
                  description={
                    <div className="product-info">
                      {product.brand && (
                        <div className="info-item">
                          <span className="label">品牌:</span>
                          <span className="value">{product.brand}</span>
                        </div>
                      )}
                      {product.material && (
                        <div className="info-item">
                          <span className="label">材质:</span>
                          <span className="value">{product.material}</span>
                        </div>
                      )}
                      {product.size && (
                        <div className="info-item">
                          <span className="label">尺寸:</span>
                          <span className="value">{product.size}</span>
                        </div>
                      )}
                      {product.color && (
                        <div className="info-item">
                          <span className="label">颜色:</span>
                          <span className="value">{product.color}</span>
                        </div>
                      )}
                      {product.images.length > 0 && (
                        <div className="info-item">
                          <PictureOutlined style={{ marginRight: 4 }} />
                          <span className="value">{product.images.length} 张图片</span>
                        </div>
                      )}
                    </div>
                  }
                />
              </Card>
            </List.Item>
          )
        }}
      />
    </div>
  )
}
