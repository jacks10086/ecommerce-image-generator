import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Material, Product } from '../types'

interface LibraryStore {
  materials: Material[]

  // 素材管理
  addMaterial: (material: Material) => void
  deleteMaterial: (id: string) => void
  clearAll: () => void

  // 查询
  getMaterialsByType: (type: 'image' | 'product') => Material[]
  searchMaterials: (keyword: string) => Material[]
}

// 生成唯一ID
const generateMaterialId = () => {
  return `material_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      materials: [],

      addMaterial: (material) =>
        set((state) => ({
          materials: [...state.materials, material]
        })),

      deleteMaterial: (id) =>
        set((state) => ({
          materials: state.materials.filter((m) => m.id !== id)
        })),

      clearAll: () =>
        set({ materials: [] }),

      getMaterialsByType: (type) => {
        return get().materials.filter((m) => m.type === type)
      },

      searchMaterials: (keyword) => {
        const lowerKeyword = keyword.toLowerCase()
        return get().materials.filter((m) => {
          if (m.type === 'product') {
            const product = m.data as Product
            return (
              product.name.toLowerCase().includes(lowerKeyword) ||
              product.category.toLowerCase().includes(lowerKeyword) ||
              product.brand?.toLowerCase().includes(lowerKeyword) ||
              m.tags.some((tag) => tag.toLowerCase().includes(lowerKeyword))
            )
          } else {
            return m.tags.some((tag) => tag.toLowerCase().includes(lowerKeyword))
          }
        })
      }
    }),
    {
      name: 'library-storage',
      version: 1
    }
  )
)

export { generateMaterialId }
