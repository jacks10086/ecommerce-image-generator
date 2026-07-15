import type { ImageTemplate } from '../types'

/**
 * 图片模板配置
 * 所有模板尺寸：800x800px
 */
export const IMAGE_TEMPLATES: Record<string, ImageTemplate> = {
  // 简约风模板
  minimal: {
    id: 'minimal',
    name: '简约风',
    background: '#FAFAFA',
    layout: {
      productImage: { x: 100, y: 80, width: 600, height: 600 },
      textStyle: {
        title: {
          font: 'bold 26px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#1A1A1A',
          y: 700
        },
        subtitle: {
          font: '16px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#666666',
          y: 740
        }
      }
    }
  },

  // 促销风模板
  promotional: {
    id: 'promotional',
    name: '促销风',
    background: '#FF6B6B', // 使用纯色背景
    layout: {
      productImage: { x: 150, y: 100, width: 500, height: 480 }, // 调整图片大小和位置
      badge: {
        x: 600,
        y: 30,
        text: '限时特惠',
        style: 'burst'
      },
      priceTag: {
        x: 50,
        y: 650,
        style: 'promotional',
        size: 'large'
      },
      textStyle: {
        title: {
          font: 'bold 32px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#FFFFFF',
          y: 650 // 调整到图片下方
        },
        subtitle: {
          font: '20px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#FFE66D',
          y: 700 // 调整到图片下方
        }
      }
    }
  },

  // 品牌风模板
  brand: {
    id: 'brand',
    name: '品牌风',
    background: '#F8F9FA',
    layout: {
      productImage: { x: 200, y: 150, width: 400, height: 400 },
      logo: {
        x: 340,
        y: 30,
        width: 120,
        height: 60
      },
      textStyle: {
        title: {
          font: '28px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#1A1A1A',
          y: 600
        },
        subtitle: {
          font: '16px "Microsoft YaHei", "PingFang SC", sans-serif',
          color: '#6C757D',
          y: 650
        }
      }
    }
  }
}

/**
 * 获取所有模板列表
 */
export function getTemplateList() {
  return Object.values(IMAGE_TEMPLATES).map(template => ({
    id: template.id,
    name: template.name
  }))
}

/**
 * 根据ID获取模板
 */
export function getTemplateById(id: string): ImageTemplate | undefined {
  return IMAGE_TEMPLATES[id]
}
