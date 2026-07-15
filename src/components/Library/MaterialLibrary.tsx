import { useState } from 'react'
import { Modal, Tabs, List, Card, Tag, Button, Input, Empty, Image, Space, Popconfirm } from 'antd'
import { DeleteOutlined, SearchOutlined, DownloadOutlined } from '@ant-design/icons'
import { useLibraryStore, generateMaterialId } from '../../stores/libraryStore'
import { useProductStore } from '../../stores/productStore'
import type { Material, Product } from '../../types'
import './MaterialLibrary.css'

interface MaterialLibraryProps {
  visible: boolean
  onClose: () => void
}

export default function MaterialLibrary({ visible, onClose }: MaterialLibraryProps) {
  const [searchKeyword, setSearchKeyword] = useState('')
  const materials = useLibraryStore((state) => state.materials)
  const addMaterial = useLibraryStore((state) => state.addMaterial)
  const deleteMaterial = useLibraryStore((state) => state.deleteMaterial)
  const searchMaterials = useLibraryStore((state) => state.searchMaterials)
  const addProduct = useProductStore((state) => state.addProduct)

  const filteredMaterials = searchKeyword
    ? searchMaterials(searchKeyword)
    : materials

  const handleImportProduct = (material: Material) => {
    if (material.type === 'product') {
      const product = material.data as Product
      // 创建新的商品副本（避免引用问题）
      addProduct({
        ...product,
        id: `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: Date.now(),
        updatedAt: Date.now()
      })
      Modal.success({
        content: `商品「${product.name}」已导入到商品列表`
      })
    }
  }

  const handleDelete = (id: string) => {
    deleteMaterial(id)
  }

  const tabs = [
    {
      key: 'all',
      label: `全部 (${materials.length})`,
      children: (
        <MaterialList
          materials={filteredMaterials}
          onImport={handleImportProduct}
          onDelete={handleDelete}
        />
      )
    },
    {
      key: 'product',
      label: `商品 (${materials.filter(m => m.type === 'product').length})`,
      children: (
        <MaterialList
          materials={filteredMaterials.filter(m => m.type === 'product')}
          onImport={handleImportProduct}
          onDelete={handleDelete}
        />
      )
    },
    {
      key: 'image',
      label: `图片 (${materials.filter(m => m.type === 'image').length})`,
      children: (
        <MaterialList
          materials={filteredMaterials.filter(m => m.type === 'image')}
          onImport={handleImportProduct}
          onDelete={handleDelete}
        />
      )
    }
  ]

  return (
    <Modal
      title="素材库"
      open={visible}
      onCancel={onClose}
      footer={null}
      width={900}
      className="material-library-modal"
    >
      <div className="material-library">
        <div className="library-toolbar">
          <Input
            placeholder="搜索素材..."
            prefix={<SearchOutlined />}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ width: 300 }}
            allowClear
          />
        </div>

        <Tabs defaultActiveKey="all" items={tabs} />
      </div>
    </Modal>
  )
}

interface MaterialListProps {
  materials: Material[]
  onImport: (material: Material) => void
  onDelete: (id: string) => void
}

function MaterialList({ materials, onImport, onDelete }: MaterialListProps) {
  if (materials.length === 0) {
    return (
      <Empty
        description="暂无素材"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    )
  }

  return (
    <List
      grid={{ gutter: 16, column: 3 }}
      dataSource={materials}
      renderItem={(material) => (
        <List.Item>
          <Card
            hoverable
            className="material-card"
            cover={
              material.type === 'image' ? (
                <Image
                  src={material.data as string}
                  alt="素材图片"
                  height={150}
                  style={{ objectFit: 'cover' }}
                />
              ) : (
                <div className="product-preview">
                  <div className="product-name">
                    {(material.data as Product).name}
                  </div>
                  <div className="product-category">
                    {(material.data as Product).category}
                  </div>
                </div>
              )
            }
            actions={[
              material.type === 'product' && (
                <Button
                  key="import"
                  type="link"
                  size="small"
                  icon={<DownloadOutlined />}
                  onClick={() => onImport(material)}
                >
                  导入
                </Button>
              ),
              <Popconfirm
                key="delete"
                title="确定删除这个素材吗？"
                onConfirm={() => onDelete(material.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button
                  type="link"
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
              description={
                <div className="material-tags">
                  {material.tags.slice(0, 3).map((tag, index) => (
                    <Tag key={index} color="blue">
                      {tag}
                    </Tag>
                  ))}
                </div>
              }
            />
          </Card>
        </List.Item>
      )}
    />
  )
}
