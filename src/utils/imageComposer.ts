import type { Product, ImageTemplate } from '../types'
import { getTemplateById } from '../templates/imageTemplates'

/**
 * 使用Canvas合成图片
 */
export async function composeImage(
  product: Product,
  templateId: string
): Promise<string> {
  const template = getTemplateById(templateId)
  if (!template) {
    throw new Error(`模板 ${templateId} 不存在`)
  }

  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 800
      canvas.height = 800
      const ctx = canvas.getContext('2d')!

      // 1. 绘制背景
      drawBackground(ctx, template)

      // 2. 绘制商品图片
      if (product.images.length > 0) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          drawProductImage(ctx, img, template.layout.productImage)
          drawText(ctx, product, template)
          drawDecorations(ctx, template, product)
          resolve(canvas.toDataURL('image/png'))
        }
        img.onerror = () => {
          // 如果图片加载失败，继续绘制其他元素
          drawText(ctx, product, template)
          drawDecorations(ctx, template, product)
          resolve(canvas.toDataURL('image/png'))
        }
        img.src = product.images[0]
      } else {
        // 没有图片，只绘制文字
        drawText(ctx, product, template)
        drawDecorations(ctx, template, product)
        resolve(canvas.toDataURL('image/png'))
      }
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 绘制背景
 */
function drawBackground(ctx: CanvasRenderingContext2D, template: ImageTemplate) {
  const { background } = template

  if (background.startsWith('linear-gradient')) {
    // 渐变背景
    drawGradientBackground(ctx, background)
  } else {
    // 纯色背景
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 800, 800)
  }
}

/**
 * 绘制渐变背景
 */
function drawGradientBackground(ctx: CanvasRenderingContext2D, gradient: string) {
  // 解析渐变参数（简化版本，只处理简单的线性渐变）
  const colorMatch = gradient.match(/#[A-Fa-f0-9]{6}/g)
  if (colorMatch && colorMatch.length >= 2) {
    const linearGradient = ctx.createLinearGradient(0, 0, 800, 800)
    linearGradient.addColorStop(0, colorMatch[0])
    linearGradient.addColorStop(1, colorMatch[1])
    ctx.fillStyle = linearGradient
  } else {
    ctx.fillStyle = '#FF6B6B' // 默认颜色
  }
  ctx.fillRect(0, 0, 800, 800)
}

/**
 * 绘制商品图片
 */
function drawProductImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  layout: { x: number; y: number; width: number; height: number }
) {
  const { x, y, width, height } = layout

  // 计算图片缩放和居中
  const imgRatio = img.width / img.height
  const canvasRatio = width / height

  let drawWidth, drawHeight, drawX, drawY

  if (imgRatio > canvasRatio) {
    // 图片更宽
    drawWidth = width
    drawHeight = width / imgRatio
    drawX = x
    drawY = y + (height - drawHeight) / 2
  } else {
    // 图片更高
    drawHeight = height
    drawWidth = height * imgRatio
    drawX = x + (width - drawWidth) / 2
    drawY = y
  }

  // 绘制图片
  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
}

/**
 * 绘制文字
 */
function drawText(
  ctx: CanvasRenderingContext2D,
  product: Product,
  template: ImageTemplate
) {
  const { textStyle } = template.layout

  // 绘制标题
  ctx.font = textStyle.title.font
  ctx.fillStyle = textStyle.title.color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const titleText = generateTitleText(product)
  wrapText(ctx, titleText, 400, textStyle.title.y, 700, 36)

  // 绘制副标题
  if (textStyle.subtitle) {
    ctx.font = textStyle.subtitle.font
    ctx.fillStyle = textStyle.subtitle.color
    const subtitleText = generateSubtitleText(product)
    ctx.fillText(subtitleText, 400, textStyle.subtitle.y)
  }
}

/**
 * 文字自动换行
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const chars = text.split('')
  let line = ''
  let lineCount = 0
  const lines: string[] = []

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i]
    const metrics = ctx.measureText(testLine)
    if (metrics.width > maxWidth && i > 0) {
      lines.push(line)
      line = chars[i]
      lineCount++
    } else {
      line = testLine
    }
  }
  lines.push(line)

  // 只显示前2行
  const displayLines = lines.slice(0, 2)
  const startY = y - ((displayLines.length - 1) * lineHeight) / 2

  displayLines.forEach((l, index) => {
    ctx.fillText(l, x, startY + index * lineHeight)
  })
}

/**
 * 绘制装饰元素
 */
function drawDecorations(
  ctx: CanvasRenderingContext2D,
  template: ImageTemplate,
  product: Product
) {
  const { layout } = template

  // 绘制促销角标
  if (layout.badge) {
    drawBadge(ctx, layout.badge)
  }

  // 绘制价格标签
  if (layout.priceTag) {
    drawPriceTag(ctx, layout.priceTag, product)
  }
}

/**
 * 绘制促销角标
 */
function drawBadge(
  ctx: CanvasRenderingContext2D,
  badge: { x: number; y: number; text: string; style: string }
) {
  ctx.save()

  // 绘制星形角标
  const { x, y, text } = badge

  ctx.translate(x, y)
  ctx.rotate((Math.PI / 180) * 15) // 旋转15度

  // 背景
  ctx.fillStyle = '#FF4D4F'
  ctx.beginPath()
  drawStar(ctx, 0, 0, 5, 60, 30)
  ctx.fill()

  // 文字
  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 16px "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 0)

  ctx.restore()
}

/**
 * 绘制星形
 */
function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = (Math.PI / 2) * 3
  let x = cx
  let y = cy
  const step = Math.PI / spikes

  ctx.moveTo(cx, cy - outerRadius)

  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius
    y = cy + Math.sin(rot) * outerRadius
    ctx.lineTo(x, y)
    rot += step

    x = cx + Math.cos(rot) * innerRadius
    y = cy + Math.sin(rot) * innerRadius
    ctx.lineTo(x, y)
    rot += step
  }

  ctx.lineTo(cx, cy - outerRadius)
  ctx.closePath()
}

/**
 * 绘制价格标签
 */
function drawPriceTag(
  ctx: CanvasRenderingContext2D,
  priceTag: { x: number; y: number; style: string; size?: string },
  product: Product
) {
  // 简化版本，暂不实现价格标签
  // 可以根据 product 中的价格信息绘制
}

/**
 * 生成标题文字
 */
function generateTitleText(product: Product): string {
  const parts = [product.name]

  if (product.brand) {
    parts.push(product.brand)
  }

  return parts.join(' ')
}

/**
 * 生成副标题文字
 */
function generateSubtitleText(product: Product): string {
  const parts: string[] = []

  if (product.material) {
    parts.push(product.material)
  }
  if (product.color) {
    parts.push(product.color)
  }

  return parts.join(' | ')
}

/**
 * 批量生成图片
 */
export async function composeImages(
  product: Product,
  templateIds: string[]
): Promise<{ templateId: string; image: string }[]> {
  const results = []

  for (const templateId of templateIds) {
    try {
      const image = await composeImage(product, templateId)
      results.push({ templateId, image })
    } catch (error) {
      console.error(`模板 ${templateId} 生成失败:`, error)
    }
  }

  return results
}
