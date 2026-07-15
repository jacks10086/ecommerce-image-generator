import { Button, Space } from 'antd'
import { AppstoreOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import './Header.css'

interface HeaderProps {
  onOpenLibrary: () => void
}

export default function Header({ onOpenLibrary }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="logo">📦</span>
        <h1 className="title">电商图文生成工具</h1>
      </div>
      <div className="header-right">
        <Space>
          <Button
            icon={<AppstoreOutlined />}
            onClick={onOpenLibrary}
          >
            素材库
          </Button>
          <Button
            icon={<QuestionCircleOutlined />}
            onClick={() => {
              // TODO: 打开帮助文档
              console.log('打开帮助')
            }}
          >
            帮助
          </Button>
        </Space>
      </div>
    </header>
  )
}
