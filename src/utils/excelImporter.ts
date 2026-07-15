import * as XLSX from 'xlsx'
import type { Product, ExcelImportResult } from '../types'

/**
 * 解析Excel文件并返回商品数据
 */
export async function parseExcel(file: File): Promise<ExcelImportResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(sheet)

        const products: Partial<Product>[] = []
        const errors: string[] = []

        rows.forEach((row: any, index: number) => {
          const rowNum = index + 2 // Excel行号从2开始（第1行是标题）

          // 验证必填字段
          if (!row['商品名称'] && !row['商品名称*']) {
            errors.push(`第${rowNum}行：缺少商品名称`)
            return
          }

          if (!row['类目'] && !row['类目*']) {
            errors.push(`第${rowNum}行：缺少类目`)
            return
          }

          // 创建商品对象
          const product: Partial<Product> = {
            id: generateId(),
            name: row['商品名称'] || row['商品名称*'],
            category: row['类目'] || row['类目*'],
            brand: row['品牌'] || '',
            material: row['材质'] || '',
            size: row['尺寸'] || '',
            color: row['颜色'] || '',
            targetAudience: row['适用人群'] || '',
            images: [],
            referenceImages: [],
            createdAt: Date.now(),
            updatedAt: Date.now()
          }

          products.push(product)
        })

        resolve({ products, errors })
      } catch (error) {
        reject(new Error('Excel文件解析失败，请检查文件格式'))
      }
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsArrayBuffer(file)
  })
}

/**
 * 生成唯一ID
 */
function generateId(): string {
  return `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 下载Excel模板
 */
export function downloadExcelTemplate() {
  const templateData = [
    {
      '商品名称*': '示例商品A',
      '类目*': '服装',
      '品牌': 'Nike',
      '材质': '棉',
      '尺寸': 'L',
      '颜色': '黑色',
      '适用人群': '男士'
    },
    {
      '商品名称*': '示例商品B',
      '类目*': '数码',
      '品牌': 'Apple',
      '材质': '铝合金',
      '尺寸': '6.1寸',
      '颜色': '金色',
      '适用人群': '通用'
    }
  ]

  const ws = XLSX.utils.json_to_sheet(templateData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '商品导入模板')

  // 设置列宽
  ws['!cols'] = [
    { wch: 20 }, // 商品名称*
    { wch: 15 }, // 类目*
    { wch: 15 }, // 品牌
    { wch: 15 }, // 材质
    { wch: 15 }, // 尺寸
    { wch: 15 }, // 颜色
    { wch: 15 }  // 适用人群
  ]

  // 下载文件
  XLSX.writeFile(wb, '商品导入模板.xlsx')
}
