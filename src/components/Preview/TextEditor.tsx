import { useState } from 'react'
import { Input, Button, Space, message, Select, Typography } from 'antd'
import { CopyOutlined, CheckOutlined } from '@ant-design/icons'

const { TextArea } = Input
const { Title } = Typography

interface TextEditorProps {
  titles?: string[]
  sellingPoints?: string[]
  onTitleChange?: (title: string) => void
  onSellingPointsChange?: (points: string[]) => void
}

export default function TextEditor({
  titles = [],
  sellingPoints = [],
  onTitleChange,
  onSellingPointsChange
}: TextEditorProps) {
  const [selectedTitle, setSelectedTitle] = useState(0)
  const [editedTitle, setEditedTitle] = useState(titles[0] || '')
  const [editedPoints, setEditedPoints] = useState(sellingPoints)

  const handleCopyTitle = () => {
    navigator.clipboard.writeText(editedTitle)
    message.success('标题已复制到剪贴板')
  }

  const handleCopyPoint = (point: string) => {
    navigator.clipboard.writeText(point)
    message.success('卖点已复制到剪贴板')
  }

  const handleCopyAll = () => {
    const text = `标题：${editedTitle}\n\n卖点：\n${editedPoints.map(p => `• ${p}`).join('\n')}`
    navigator.clipboard.writeText(text)
    message.success('全部文案已复制到剪贴板')
  }

  const handleTitleSelect = (index: number) => {
    setSelectedTitle(index)
    setEditedTitle(titles[index])
    onTitleChange?.(titles[index])
  }

  const handleTitleEdit = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditedTitle(e.target.value)
    onTitleChange?.(e.target.value)
  }

  const handlePointEdit = (index: number, value: string) => {
    const newPoints = [...editedPoints]
    newPoints[index] = value
    setEditedPoints(newPoints)
    onSellingPointsChange?.(newPoints)
  }

  if (titles.length === 0 && sellingPoints.length === 0) {
    return null
  }

  return (
    <div className="text-editor">
      {/* 标题选择器 */}
      <div className="editor-section">
        <div className="section-header">
          <Title level={5}>标题</Title>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={handleCopyTitle}
          >
            复制
          </Button>
        </div>

        {titles.length > 1 && (
          <Select
            value={selectedTitle}
            onChange={handleTitleSelect}
            style={{ width: '100%', marginBottom: 8 }}
            options={titles.map((title, index) => ({
              label: title.length > 30 ? title.substring(0, 30) + '...' : title,
              value: index
            }))}
          />
        )}

        <TextArea
          value={editedTitle}
          onChange={handleTitleEdit}
          rows={2}
          maxLength={30}
          showCount
          placeholder="请输入或选择标题"
        />
      </div>

      {/* 卖点编辑器 */}
      <div className="editor-section">
        <div className="section-header">
          <Title level={5}>卖点文案</Title>
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={handleCopyAll}
          >
            复制全部
          </Button>
        </div>

        {editedPoints.map((point, index) => (
          <div key={index} className="point-item">
            <TextArea
              value={point}
              onChange={(e) => handlePointEdit(index, e.target.value)}
              rows={2}
              maxLength={100}
              showCount
              placeholder={`卖点 ${index + 1}`}
            />
            <Button
              type="text"
              size="small"
              icon={<CopyOutlined />}
              onClick={() => handleCopyPoint(point)}
              style={{ marginTop: 4 }}
            >
              复制
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
