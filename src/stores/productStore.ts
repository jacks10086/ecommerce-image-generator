import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product, GeneratedResult } from '../types'

interface ProductStore {
  products: Product[]
  currentProductId: string | null
  generatedResults: Record<string, GeneratedResult>

  // 商品管理
  addProduct: (product: Product) => void
  updateProduct: (id: string, updates: Partial<Product>) => void
  deleteProduct: (id: string) => void
  setCurrentProduct: (id: string | null) => void
  clearAll: () => void

  // 生成结果管理
  setGeneratedResult: (productId: string, result: GeneratedResult) => void
  getGeneratedResult: (productId: string) => GeneratedResult | undefined
}

// 生成唯一ID
const generateId = () => {
  return `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useProductStore = create<ProductStore>()(
  persist(
    (set, get) => ({
      products: [],
      currentProductId: null,
      generatedResults: {},

      addProduct: (product) =>
        set((state) => ({
          products: [...state.products, product]
        })),

      updateProduct: (id, updates) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
          )
        })),

      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
          generatedResults: Object.fromEntries(
            Object.entries(state.generatedResults).filter(([key]) => key !== id)
          )
        })),

      setCurrentProduct: (id) =>
        set({ currentProductId: id }),

      clearAll: () =>
        set({ products: [], currentProductId: null, generatedResults: {} }),

      setGeneratedResult: (productId, result) =>
        set((state) => ({
          generatedResults: {
            ...state.generatedResults,
            [productId]: result
          }
        })),

      getGeneratedResult: (productId) => {
        return get().generatedResults[productId]
      }
    }),
    {
      name: 'product-storage',
      version: 1,
      // 自定义序列化，处理大图片数据
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name)
          return str ? JSON.parse(str) : null
        },
        setItem: (name, value) => {
          // 检查存储大小，超过5MB提示用户
          const str = JSON.stringify(value)
          const sizeInMB = (str.length * 2) / (1024 * 1024) // UTF-16 字符
          if (sizeInMB > 5) {
            console.warn(`存储空间使用: ${sizeInMB.toFixed(2)}MB，建议清理旧数据`)
          }
          localStorage.setItem(name, str)
        },
        removeItem: (name) => localStorage.removeItem(name)
      }
    }
  )
)

export { generateId }
