import { describe, it, expect } from 'vitest'
import { generateText, deduplicateStrings, validateTitle, validateSellingPoint } from './textGenerator'
import type { Product } from '../types'

describe('deduplicateStrings', () => {
  it('正常去重：保留首次出现顺序', () => {
    expect(deduplicateStrings(['A', 'B', 'A', 'C'])).toEqual(['A', 'B', 'C'])
  })

  it('全相同：只剩一个', () => {
    expect(deduplicateStrings(['X', 'X', 'X'])).toEqual(['X'])
  })

  it('无重复：不变', () => {
    expect(deduplicateStrings(['A', 'B', 'C'])).toEqual(['A', 'B', 'C'])
  })

  it('空数组：返回空', () => {
    expect(deduplicateStrings([])).toEqual([])
  })

  it('单元素：不变', () => {
    expect(deduplicateStrings(['A'])).toEqual(['A'])
  })

  it('输入不变性：原数组不被修改', () => {
    const input = ['A', 'B', 'A', 'C']
    const copy = [...input]
    deduplicateStrings(input)
    expect(input).toEqual(copy)
  })
})

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'test-1',
    name: '纯棉T恤',
    category: '服装',
    brand: '优衣库',
    material: '纯棉',
    size: 'M',
    color: '白色',
    targetAudience: '青年',
    images: [],
    referenceImages: [],
    createdAt: 0,
    updatedAt: 0,
    ...overrides,
  }
}

describe('generateText - titles 去重', () => {
  // 2.2 无重复时保持不变
  it('2.2 各字段非空时返回互异标题，每条长度 10-30，至多 5 条', () => {
    const { titles } = generateText(makeProduct())
    expect(titles.length).toBeLessThanOrEqual(5)
    titles.forEach(t => {
      expect(t.length).toBeGreaterThanOrEqual(10)
      expect(t.length).toBeLessThanOrEqual(30)
    })
    expect(new Set(titles).size).toBe(titles.length) // 无重复
  })

  // 2.3 空字段致多模板坍缩为同值（多组变体，任一触发重复则去重生效）
  it('2.3 多组空字段 product，titles 均无重复', () => {
    const variants = [
      makeProduct({ name: '商品名测试', category: '', brand: '', material: '', size: '', color: '', targetAudience: '' }),
      makeProduct({ name: '纯棉T恤', category: '服装', brand: '', material: '', size: '', color: '', targetAudience: '' }),
      makeProduct({ name: 'T恤', category: '', brand: '优衣库', material: '', size: '', color: '', targetAudience: '' }),
      makeProduct({ name: '运动鞋', category: '鞋', brand: '耐克', material: '', size: '', color: '', targetAudience: '' }),
    ]
    for (const product of variants) {
      const { titles } = generateText(product)
      titles.forEach(t => {
        expect(t.length).toBeGreaterThanOrEqual(10)
        expect(t.length).toBeLessThanOrEqual(30)
      })
      expect(new Set(titles).size).toBe(titles.length) // 无重复
    }
  })

  // 2.4 全空极端（name 非空，其他空）
  it('2.4 brand~targetAudience 均空、name 非空时不抛错，titles 满足长度且无重复', () => {
    const product = makeProduct({
      name: '测试商品',
      category: '', brand: '', material: '', size: '', color: '', targetAudience: '',
    })
    expect(() => generateText(product)).not.toThrow()
    const { titles } = generateText(product)
    titles.forEach(t => {
      expect(t.length).toBeGreaterThanOrEqual(10)
      expect(t.length).toBeLessThanOrEqual(30)
    })
    expect(new Set(titles).size).toBe(titles.length)
  })

  // 2.4b name 也为空串
  it('2.4b 所有字段（含 name）为空串时不抛错，titles 满足长度约束或为空', () => {
    const product = makeProduct({
      name: '', category: '', brand: '', material: '', size: '', color: '', targetAudience: '',
    })
    expect(() => generateText(product)).not.toThrow()
    const { titles } = generateText(product)
    titles.forEach(t => {
      expect(t.length).toBeGreaterThanOrEqual(10)
      expect(t.length).toBeLessThanOrEqual(30)
    })
    expect(new Set(titles).size).toBe(titles.length)
  })

  // 2.5 去重先于数量截断（titles 至多 5 且无重复）
  it('2.5 titles 至多 5 条且无重复', () => {
    const { titles } = generateText(makeProduct())
    expect(titles.length).toBeLessThanOrEqual(5)
    expect(new Set(titles).size).toBe(titles.length)
  })

  // 2.6 mutation check（贵模型手动改 src 验证，见 execution-log）
})

describe('generateText - sellingPoints 既有行为快照', () => {
  it('sellingPoints 每条长度 >= 10，至多 3 条', () => {
    const { sellingPoints } = generateText(makeProduct())
    expect(sellingPoints.length).toBeLessThanOrEqual(3)
    sellingPoints.forEach(s => expect(s.length).toBeGreaterThanOrEqual(10))
  })
})

describe('validate* 既有行为', () => {
  it('validateTitle: 长度 10-30 为 true', () => {
    expect(validateTitle('短')).toBe(false)
    expect(validateTitle('这是一个刚好十个字的标题测')).toBe(true)
  })

  it('validateSellingPoint: 长度 10-100 为 true', () => {
    expect(validateSellingPoint('短')).toBe(false)
    expect(validateSellingPoint('这是一条长度足够的卖点文案测试用例')).toBe(true)
  })
})
