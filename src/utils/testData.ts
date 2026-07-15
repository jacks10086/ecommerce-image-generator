import type { Product } from '../types'
import { generateId } from '../stores/productStore'

/**
 * 测试商品数据
 */
export const TEST_PRODUCTS: Product[] = [
  {
    id: generateId(),
    name: 'Nike Air Max 270 运动跑鞋',
    category: '运动鞋',
    brand: 'Nike',
    material: '网面+橡胶底',
    size: '42',
    color: '黑白配色',
    targetAudience: '男士',
    images: [
      'https://img.alicdn.com/imgextra/i4/2215303270077/O1CN01HhKJkM1h6CgZVh0Eu_!!2215303270077.jpg'
    ],
    referenceImages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: generateId(),
    name: '纯棉短袖T恤男士夏季潮流',
    category: '服装',
    brand: '优衣库',
    material: '100%纯棉',
    size: 'L',
    color: '白色',
    targetAudience: '男士',
    images: [
      'https://img.alicdn.com/imgextra/i1/2215303270077/O1CN01ZmMhXh1h6CgbBrJUz_!!2215303270077.jpg'
    ],
    referenceImages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: generateId(),
    name: 'Apple iPhone 15 Pro Max 手机',
    category: '数码产品',
    brand: 'Apple',
    material: '钛金属',
    size: '6.7英寸',
    color: '原色钛金属',
    targetAudience: '通用',
    images: [
      'https://img.alicdn.com/imgextra/i3/2215303270077/O1CN01KqZgZS1h6CgTnBFcI_!!2215303270077.jpg'
    ],
    referenceImages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: generateId(),
    name: '北欧风格布艺沙发',
    category: '家具',
    brand: '林氏木业',
    material: '棉麻布+实木框架',
    size: '三人位',
    color: '浅灰色',
    targetAudience: '家庭',
    images: [
      'https://img.alicdn.com/imgextra/i2/2215303270077/O1CN01tJKNHU1h6CgW5pSbU_!!2215303270077.jpg'
    ],
    referenceImages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: generateId(),
    name: '保温杯大容量不锈钢水杯',
    category: '日用品',
    brand: '膳魔师',
    material: '304不锈钢',
    size: '500ml',
    color: '星空蓝',
    targetAudience: '通用',
    images: [
      'https://img.alicdn.com/imgextra/i4/2215303270077/O1CN01QxlZcQ1h6CgTnCDOo_!!2215303270077.jpg'
    ],
    referenceImages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
]

/**
 * 加载测试数据
 */
export function loadTestData(): Product[] {
  return TEST_PRODUCTS.map(product => ({
    ...product,
    id: generateId(), // 重新生成ID避免冲突
    createdAt: Date.now(),
    updatedAt: Date.now()
  }))
}
