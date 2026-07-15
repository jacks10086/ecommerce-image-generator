import { Button, Modal, Space } from 'antd'
import { ExperimentOutlined, ClearOutlined } from '@ant-design/icons'
import { useProductStore } from '../../stores/productStore'
import { loadTestData } from '../../utils/testData'
import { message } from 'antd'
import './TestDataLoader.css'

interface TestDataLoaderProps {
  onLoadComplete?: () => void
}

export default function TestDataLoader({ onLoadComplete }: TestDataLoaderProps) {
  const addProduct = useProductStore((state) => state.addProduct)
  const products = useProductStore((state) => state.products)
  const clearAll = useProductStore((state) => state.clearAll)

  const handleLoadTestData = () => {
    Modal.confirm({
      title: '加载测试数据',
      content: `这将添加 5 个测试商品到列表中，是否继续？`,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        const testData = loadTestData()
        testData.forEach(product => addProduct(product))
        message.success(`已添加 ${testData.length} 个测试商品`)
        onLoadComplete?.()
      }
    })
  }

  const handleClearAll = () => {
    if (products.length === 0) {
      message.info('商品列表已为空')
      return
    }

    Modal.confirm({
      title: '清空所有数据',
      content: `确定要清空 ${products.length} 个商品吗？此操作不可恢复。`,
      okText: '确定清空',
      cancelText: '取消',
      okType: 'danger',
      onOk: () => {
        clearAll()
        message.success('已清空所有商品')
      }
    })
  }

  return (
    <div className="test-data-loader">
      <Space>
        <Button
          type="primary"
          icon={<ExperimentOutlined />}
          onClick={handleLoadTestData}
          ghost
        >
          加载测试数据
        </Button>
        <Button
          icon={<ClearOutlined />}
          onClick={handleClearAll}
          danger
          ghost
        >
          清空数据
        </Button>
      </Space>
      <div className="test-hint">
        💡 提示：点击"加载测试数据"可快速填充测试商品
      </div>
    </div>
  )
}
