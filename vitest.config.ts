import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node', // textGenerator 纯函数用 node；后续组件测试改 jsdom
  },
})
