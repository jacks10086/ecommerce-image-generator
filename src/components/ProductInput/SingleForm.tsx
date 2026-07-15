import { useState } from 'react'
import { Form, Input, Button, message, Space, Divider } from 'antd'
import { PlusOutlined, ClearOutlined } from '@ant-design/icons'
import ImageUploader from '../ImageUpload/ImageUploader'
import type { Product } from '../../types'
import { useProductStore, generateId } from '../../stores/productStore'
import './SingleForm.css'

export default function SingleForm() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const addProduct = useProductStore((state) => state.addProduct)

  const handleSubmit = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()

      const product: Product = {
        id: generateId(),
        name: values.name,
        category: values.category,
        brand: values.brand || '',
        material: values.material || '',
        size: values.size || '',
        color: values.color || '',
        targetAudience: values.targetAudience || '',
        images: values.images || [],
        referenceImages: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      addProduct(product)
      message.success('商品添加成功！')
      form.resetFields()
    } catch (error) {
      console.error('表单验证失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    form.resetFields()
  }

  return (
    <div className="single-form">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        <Form.Item
          label="商品名称"
          name="name"
          rules={[{ required: true, message: '请输入商品名称' }]}
        >
          <Input placeholder="请输入商品名称" maxLength={100} />
        </Form.Item>

        <Form.Item
          label="类目"
          name="category"
          rules={[{ required: true, message: '请输入类目' }]}
        >
          <Input placeholder="如：服装、数码、家居" maxLength={50} />
        </Form.Item>

        <Form.Item label="品牌" name="brand">
          <Input placeholder="请输入品牌名称" maxLength={50} />
        </Form.Item>

        <Form.Item label="材质" name="material">
          <Input placeholder="如：棉、真皮、铝合金" maxLength={50} />
        </Form.Item>

        <Form.Item label="尺寸" name="size">
          <Input placeholder="如：L、XL、6.1寸" maxLength={50} />
        </Form.Item>

        <Form.Item label="颜色" name="color">
          <Input placeholder="如：黑色、白色、金色" maxLength={50} />
        </Form.Item>

        <Form.Item label="适用人群" name="targetAudience">
          <Input placeholder="如：男士、女士、通用" maxLength={50} />
        </Form.Item>

        <Divider />

        <Form.Item label="商品图片" name="images">
          <ImageUploader label="" maxCount={5} />
        </Form.Item>

        <Form.Item label="参考图（可选）" name="referenceImages">
          <ImageUploader label="" maxCount={3} />
        </Form.Item>

        <Form.Item>
          <Space style={{ width: '100%' }} direction="vertical">
            <Button
              type="primary"
              htmlType="submit"
              icon={<PlusOutlined />}
              loading={loading}
              block
            >
              添加商品
            </Button>
            <Button
              icon={<ClearOutlined />}
              onClick={handleReset}
              block
            >
              清空表单
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  )
}
