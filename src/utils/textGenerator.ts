import type { Product } from '../types'

/**
 * 标题模板
 */
const TITLE_TEMPLATES = [
  '【爆款推荐】{name} {brand}',
  '{name} {color} {material} 专柜正品',
  '新款{name} {targetAudience}必备',
  '{brand} {name} {size} {color} 官方正品',
  '{category}精选 {name} 高品质{material}'
]

/**
 * 卖点文案模板
 */
const SELLING_POINT_TEMPLATES = [
  '✓ {brand}品牌保障，{material}材质经久耐用',
  '✓ {size}尺寸，{targetAudience}首选',
  '✓ {color}配色时尚百搭，彰显品味',
  '✓ {material}材质，舒适透气，品质保证',
  '✓ {brand}官方正品，售后无忧'
]

/**
 * 字符串数组去重，保留首次出现顺序
 */
export function deduplicateStrings(items: string[]): string[] {
  return items.filter((t, i, arr) => arr.indexOf(t) === i)
}

/**
 * 生成文案
 */
export function generateText(product: Product): {
  titles: string[]
  sellingPoints: string[]
} {
  const titles = deduplicateStrings(
    TITLE_TEMPLATES.map(template =>
      fillTemplate(template, product)
    )
      .filter(t => t.length >= 10 && t.length <= 30)
  ).slice(0, 5) // 最多5个标题

  const sellingPoints = SELLING_POINT_TEMPLATES.map(template =>
    fillTemplate(template, product)
  )
    .filter(s => s.length >= 10)
    .slice(0, 3) // 最多3个卖点

  return { titles, sellingPoints }
}

/**
 * 填充模板变量
 */
function fillTemplate(template: string, product: Product): string {
  return template
    .replace(/{name}/g, product.name)
    .replace(/{category}/g, product.category)
    .replace(/{brand}/g, product.brand || '')
    .replace(/{material}/g, product.material || '')
    .replace(/{size}/g, product.size || '')
    .replace(/{color}/g, product.color || '')
    .replace(/{targetAudience}/g, product.targetAudience || '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 验证标题长度
 */
export function validateTitle(title: string): boolean {
  return title.length >= 10 && title.length <= 30
}

/**
 * 验证卖点长度
 */
export function validateSellingPoint(text: string): boolean {
  return text.length >= 10 && text.length <= 100
}
