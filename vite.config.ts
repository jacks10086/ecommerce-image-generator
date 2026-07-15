import { defineConfig } from 'vite'

// https://vitejs.dev/config/
export default defineConfig({
  // 防止清屏
  clearScreen: false,
  // 服务器配置
  server: {
    port: 3000,
    open: true,
    // 热更新
    hmr: true,
  },
  // 构建配置
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
