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

      // 清空画布
      ctx.clearRect(0, 0, 800, 800)

      // 1. 绘制背景
      drawBackground(ctx, template)

      // 2. 绘制商品图片
      if (product.images.length > 0) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          drawProductImage(ctx, img, template.layout.productImage)

          // 3. 绘制装饰元素
          drawDecorations(ctx, template)

          // 4. 绘制文字（最后绘制，确保在最上层）
          drawText(ctx, product, template)

          resolve(canvas.toDataURL('image/png'))
        }
        img.onerror = () => {
          drawDecorations(ctx, template)
          drawText(ctx, product, template)
          resolve(canvas.toDataURL('image/png'))
        }
        img.src = product.images[0]
      } else {
        drawDecorations(ctx, template)
        drawText(ctx, product, template)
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
    drawGradientBackground(ctx, background)
  } else {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 800, 800)
  }
}

/**
 * 绘制渐变背景
 */
function drawGradientBackground(ctx: CanvasRenderingContext2D, gradient: string) {
  const colorMatch = gradient.match(/#[A-Fa-f0-9]{6}/g)
  if (colorMatch && colorMatch.length >= 2) {
    const linearGradient = ctx.createLinearGradient(0, 0, 800, 800)
    linearGradient.addColorStop(0, colorMatch[0])
    linearGradient.addColorStop(1, colorMatch[1])
    ctx.fillStyle = linearGradient
  } else {
    ctx.fillStyle = '#FF6B6B'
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

  const imgRatio = img.width / img.height
  const canvasRatio = width / height

  let drawWidth, drawHeight, drawX, drawY

  if (imgRatio > canvasRatio) {
    drawWidth = width
    drawHeight = width / imgRatio
    drawX = x
    drawY = y + (height - drawHeight) / 2
  } else {
    drawHeight = height
    drawWidth = height * imgRatio
    drawX = x + (width - drawWidth) / 2
    drawY = y
  }

  ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
}

/**
 * 绘制装饰元素
 */
function drawDecorations(ctx: CanvasRenderingContext2D, template: ImageTemplate) {
  const { layout, id } = template

  // 简约风装饰
  if (id === 'minimal') {
    // 底部蓝色装饰线
    ctx.fillStyle = '#1890ff'
    ctx.fillRect(0, 680, 800, 4)

    // 左上角装饰
    ctx.fillRect(0, 0, 4, 100)
    ctx.fillRect(0, 0, 100, 4)

    // 右下角装饰
    ctx.fillRect(796, 700, 4, 100)
    ctx.fillRect(700, 796, 100, 4)

    // 圆形装饰
    ctx.beginPath()
    ctx.arc(40, 40, 15, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(24, 144, 255, 0.1)'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(760, 760, 20, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(24, 144, 255, 0.08)'
    ctx.fill()
  }

  // 促销风角标
  if (layout.badge) {
    drawBadge(ctx, layout.badge)
  }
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
  const id = template.id

  console.log('绘制文字 - 模板:', id)
  console.log('商品:', product.name)

  // 简约风：绘制文字背景（先绘制，再绘制文字）
  if (id === 'minimal') {
    console.log('绘制简约风文字背景')
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    roundRect(ctx, 50, 580, 700, 90, 8) // 调整背景框位置，覆盖文字区域
    ctx.fill()
  }

  // 绘制标题
  console.log('标题坐标:', textStyle.title.y)
  console.log('标题颜色:', textStyle.title.color)
  console.log('标题字体:', textStyle.title.font)

  ctx.font = textStyle.title.font
  ctx.fillStyle = textStyle.title.color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const titleText = generateTitleText(product)
  console.log('标题文本:', titleText)

  const truncatedTitle = truncateText(ctx, titleText, 700)
  console.log('截断后标题:', truncatedTitle)

  ctx.fillText(truncatedTitle, 400, textStyle.title.y)
  console.log('标题绘制完成')

  // 绘制副标题
  if (textStyle.subtitle) {
    console.log('副标题坐标:', textStyle.subtitle.y)
    ctx.font = textStyle.subtitle.font
    ctx.fillStyle = textStyle.subtitle.color
    const subtitleText = generateSubtitleText(product)
    console.log('副标题文本:', subtitleText)
    const truncatedSubtitle = truncateText(ctx, subtitleText, 700)
    ctx.fillText(truncatedSubtitle, 400, textStyle.subtitle.y)
    console.log('副标题绘制完成')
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
  const { x, y, text } = badge

  ctx.translate(x, y)
  ctx.rotate((Math.PI / 180) * 15)

  ctx.fillStyle = '#FF4D4F'
  ctx.beginPath()
  drawStar(ctx, 0, 0, 5, 60, 30)
  ctx.fill()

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
 * 截断文本
 */
function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) {
    return text
  }

  let truncated = text
  while (ctx.measureText(truncated + '...').width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1)
  }

  return truncated + '...'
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
