import { useState, useRef, useEffect } from 'react'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import Header from './components/Layout/Header'
import ProductInput from './components/ProductInput/ProductInput'
import ResultPreview from './components/Preview/ResultPreview'
import MaterialLibrary from './components/Library/MaterialLibrary'
import './App.css'

function App() {
  const [sidebarWidth, setSidebarWidth] = useState(400)
  const [isResizing, setIsResizing] = useState(false)
  const [libraryVisible, setLibraryVisible] = useState(false)
  const sidebarRef = useRef<HTMLDivElement>(null)

  // 处理拖拽调整宽度
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return

      const newWidth = e.clientX
      // 限制最小和最大宽度
      if (newWidth >= 300 && newWidth <= 600) {
        setSidebarWidth(newWidth)
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
    }

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isResizing])

  const handleMouseDown = () => {
    setIsResizing(true)
  }

  return (
    <ConfigProvider locale={zhCN}>
      <div className="app">
        <Header onOpenLibrary={() => setLibraryVisible(true)} />

        <main className="main">
          {/* 左侧商品录入区 */}
          <aside
            ref={sidebarRef}
            className="sidebar"
            style={{ width: sidebarWidth }}
          >
            <ProductInput />
          </aside>

          {/* 拖拽分隔线 */}
          <div
            className={`resizer ${isResizing ? 'resizing' : ''}`}
            onMouseDown={handleMouseDown}
          />

          {/* 右侧结果预览区 */}
          <section className="content">
            <ResultPreview />
          </section>
        </main>

        {/* 素材库弹窗 */}
        <MaterialLibrary
          visible={libraryVisible}
          onClose={() => setLibraryVisible(false)}
        />
      </div>
    </ConfigProvider>
  )
}

export default App
