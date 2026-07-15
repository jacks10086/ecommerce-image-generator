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

      // 2. 绘制装饰元素（底层）
      drawBottomDecorations(ctx, template)

      // 3. 绘制商品图片
      if (product.images.length > 0) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          drawProductImage(ctx, img, template.layout.productImage)
          // 4. 绘制文字（包含文字背景）
          drawText(ctx, product, template)
          // 5. 绘制装饰元素（顶层）
          drawTopDecorations(ctx, template, product)
          resolve(canvas.toDataURL('image/png'))
        }
        img.onerror = () => {
          // 如果图片加载失败，继续绘制其他元素
          drawText(ctx, product, template)
          drawTopDecorations(ctx, template, product)
          resolve(canvas.toDataURL('image/png'))
        }
        img.src = product.images[0]
      } else {
        // 没有图片，只绘制文字
        drawText(ctx, product, template)
        drawTopDecorations(ctx, template, product)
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
 * 绘制底层装饰元素（在图片和文字之前）
 */
function drawBottomDecorations(ctx: CanvasRenderingContext2D, template: ImageTemplate) {
  const { id } = template

  // 为简约风模板添加装饰
  if (id === 'minimal') {
    // 绘制底部装饰条
    ctx.fillStyle = '#1890ff'
    ctx.fillRect(0, 680, 800, 4)

    // 绘制左上角装饰
    ctx.fillStyle = '#1890ff'
    ctx.fillRect(0, 0, 4, 100)
    ctx.fillRect(0, 0, 100, 4)

    // 绘制右下角装饰
    ctx.fillRect(796, 700, 4, 100)
    ctx.fillRect(700, 796, 100, 4)

    // 绘制圆形装饰
    ctx.beginPath()
    ctx.arc(40, 40, 15, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(24, 144, 255, 0.1)'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(760, 760, 20, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(24, 144, 255, 0.08)'
    ctx.fill()
  }
}

/**
 * 绘制文字（包含文字背景）
 */
function drawText(
  ctx: CanvasRenderingContext2D,
  product: Product,
  template: ImageTemplate
) {
  const { textStyle, id } = template.layout

  // 为简约风模板绘制文字背景
  if (id === 'minimal') {
    // 先绘制文字背景区域
    ctx.save()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 2
    roundRect(ctx, 50, 690, 700, 70, 8)
    ctx.fill()
    ctx.restore()
  }

  // 重置绘图状态
  ctx.save()

  // 绘制标题（单行）
  ctx.font = textStyle.title.font
  ctx.fillStyle = textStyle.title.color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const titleText = generateTitleText(product)

  // 简化：标题只显示一行，超过则截断
  const truncatedTitle = truncateText(ctx, titleText, 700)
  ctx.fillText(truncatedTitle, 400, textStyle.title.y)

  // 绘制副标题
  if (textStyle.subtitle) {
    ctx.font = textStyle.subtitle.font
    ctx.fillStyle = textStyle.subtitle.color
    const subtitleText = generateSubtitleText(product)
    const truncatedSubtitle = truncateText(ctx, subtitleText, 700)
    ctx.fillText(truncatedSubtitle, 400, textStyle.subtitle.y)
  }

  ctx.restore()
}

/**
 * 截断文本（超过宽度显示省略号）
 */
function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  let truncated = text
  const metrics = ctx.measureText(truncated)

  if (metrics.width <= maxWidth) {
    return truncated
  }

  // 逐步删除字符直到符合宽度
  while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1)
  }

  return truncated + '...'
}

/**
 * 绘制顶层装饰元素（在文字之后）
 */
function drawTopDecorations(
  ctx: CanvasRenderingContext2D,
  template: ImageTemplate,
  product: Product
) {
  const { layout } = template

  // 绘制促销角标（确保不被遮挡）
  if (layout.badge) {
    drawBadge(ctx, layout.badge)
  }

  // 绘制价格标签
  if (layout.priceTag) {
    drawPriceTag(ctx, layout.priceTag, product)
  }
}

/**
 * 绘制圆角矩形
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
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
