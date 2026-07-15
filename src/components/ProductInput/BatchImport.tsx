import { useState } from 'react'
import { Upload, Button, message, Alert, List, Space, Divider } from 'antd'
import { UploadOutlined, DownloadOutlined, FileExcelOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd/es/upload/interface'
import { parseExcel, downloadExcelTemplate } from '../../utils/excelImporter'
import { useProductStore } from '../../stores/productStore'
import type { Product } from '../../types'
import './BatchImport.css'

export default function BatchImport() {
  const [loading, setLoading] = useState(false)
  const [importResult, setImportResult] = useState<{
    success: number
    errors: string[]
  } | null>(null)
  const addProduct = useProductStore((state) => state.addProduct)

  const handleUpload = async (file: File) => {
    setLoading(true)
    setImportResult(null)

    try {
      const result = await parseExcel(file)

      if (result.errors.length > 0) {
        setImportResult({
          success: result.products.length,
          errors: result.errors
        })

        if (result.products.length > 0) {
          // 即使有错误，也导入成功的数据
          result.products.forEach((product) => {
            addProduct(product as Product)
          })
          message.warning(`成功导入 ${result.products.length} 条数据，但有 ${result.errors.length} 条错误`)
        } else {
          message.error('导入失败，请检查文件格式')
        }
      } else {
        // 全部成功
        result.products.forEach((product) => {
          addProduct(product as Product)
        })
        setImportResult({
          success: result.products.length,
          errors: []
        })
        message.success(`成功导入 ${result.products.length} 条数据`)
      }
    } catch (error: any) {
      message.error(error.message || '文件解析失败')
    } finally {
      setLoading(false)
    }

    return false // 阻止默认上传行为
  }

  const uploadProps: UploadProps = {
    accept: '.xlsx,.xls',
    beforeUpload: handleUpload,
    showUploadList: false
  }

  return (
    <div className="batch-import">
      <Alert
        message="导入说明"
        description={
          <div>
            <p>• Excel文件第一行为标题行</p>
            <p>• 必填字段：商品名称、类目</p>
            <p>• 支持格式：.xlsx、.xls</p>
          </div>
        }
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Space direction="vertical" style={{ width: '100%' }}>
        <Upload {...uploadProps}>
          <Button
            icon={<UploadOutlined />}
            loading={loading}
            block
            size="large"
          >
            上传Excel文件
          </Button>
        </Upload>

        <Button
          icon={<DownloadOutlined />}
          onClick={downloadExcelTemplate}
          block
        >
          下载Excel模板
        </Button>
      </Space>

      {importResult && (
        <div className="import-result">
          <Divider />

          {importResult.success > 0 && (
            <Alert
              message={`成功导入 ${importResult.success} 条数据`}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {importResult.errors.length > 0 && (
            <Alert
              message={`发现 ${importResult.errors.length} 条错误`}
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {importResult.errors.length > 0 && (
            <List
              size="small"
              header={<strong>错误详情</strong>}
              bordered
              dataSource={importResult.errors}
              renderItem={(item) => (
                <List.Item>
                  <FileExcelOutlined style={{ marginRight: 8, color: '#faad14' }} />
                  {item}
                </List.Item>
              )}
              style={{ maxHeight: 200, overflow: 'auto' }}
            />
          )}
        </div>
      )}
    </div>
  )
}
