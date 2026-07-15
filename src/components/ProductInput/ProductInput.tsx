import { useState } from 'react'
import { Tabs, Divider, Checkbox, Button, message } from 'antd'
import { FormOutlined, UploadOutlined, AppstoreOutlined } from '@ant-design/icons'
import SingleForm from './SingleForm'
import BatchImport from './BatchImport'
import ProductList from './ProductList'
import TestDataLoader from '../TestDataLoader/TestDataLoader'
import { useProductStore } from '../../stores/productStore'
import { useLibraryStore, generateMaterialId } from '../../stores/libraryStore'
import type { Material } from '../../types'
import './ProductInput.css'

export default function ProductInput() {
  const [activeTab, setActiveTab] = useState('single')
  const [saveToLibrary, setSaveToLibrary] = useState(false)
  const products = useProductStore((state) => state.products)
  const addMaterial = useLibraryStore((state) => state.addMaterial)

  const handleGenerateDrafts = () => {
    if (products.length === 0) {
      message.warning('请先添加商品')
      return
    }

    // 如果勾选了保存到素材库
    if (saveToLibrary) {
      products.forEach((product) => {
        const material: Material = {
          id: generateMaterialId(),
          type: 'product',
          data: product,
          tags: [
            product.category,
            product.brand || '',
            product.material || ''
          ].filter(tag => tag !== ''),
          createdAt: Date.now()
        }
        addMaterial(material)
      })
      message.success(`已保存 ${products.length} 个商品到素材库`)
    }

    // 提示用户查看右侧预览区
    message.success(`已添加 ${products.length} 个商品，请在右侧查看生成结果`)
  }

  return (
    <div className="product-input">
      {/* 测试数据加载器 */}
      <TestDataLoader onLoadComplete={() => message.success('测试数据已加载，请在右侧查看生成结果')} />

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'single',
            label: (
              <span>
                <FormOutlined />
                单个录入
              </span>
            ),
            children: <SingleForm />,
          },
          {
            key: 'batch',
            label: (
              <span>
                <UploadOutlined />
                Excel批量导入
              </span>
            ),
            children: <BatchImport />,
          },
        ]}
        size="small"
      />

      <Divider />

      <ProductList />

      {products.length > 0 && (
        <div className="action-bar">
          <Checkbox
            checked={saveToLibrary}
            onChange={(e) => setSaveToLibrary(e.target.checked)}
          >
            保存到素材库
          </Checkbox>
          <Button
            type="primary"
            size="large"
            icon={<AppstoreOutlined />}
            onClick={handleGenerateDrafts}
            block
          >
            批量生成草稿 ({products.length})
          </Button>
        </div>
      )}
    </div>
  )
}
