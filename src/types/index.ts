/**
 * 商品数据结构
 */
export interface Product {
  id: string;
  name: string;           // 必填
  category: string;       // 必填
  brand?: string;
  material?: string;
  size?: string;
  color?: string;
  targetAudience?: string;
  images: string[];       // base64编码
  referenceImages: string[]; // 参考图
  createdAt: number;
  updatedAt: number;
}

/**
 * 生成结果
 */
export interface GeneratedResult {
  productId: string;
  mainImages: {
    template: string;     // 模板名称
    templateId: string;   // 模板ID
    image: string;        // base64
  }[];
  titles: string[];       // 多个标题版本
  sellingPoints: string[]; // 卖点文案
  generatedAt: number;
}

/**
 * 素材库
 */
export interface Material {
  id: string;
  type: 'image' | 'product';
  data: Product | string; // 商品或图片base64
  tags: string[];
  createdAt: number;
}

/**
 * 图片模板
 */
export interface ImageTemplate {
  id: string;
  name: string;
  background: string;
  layout: {
    productImage: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    logo?: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    badge?: {
      x: number;
      y: number;
      text: string;
      style: string;
    };
    priceTag?: {
      x: number;
      y: number;
      style: string;
      size?: string;
    };
    textStyle: {
      title: {
        font: string;
        color: string;
        y: number;
      };
      subtitle?: {
        font: string;
        color: string;
        y: number;
      };
    };
  };
}

/**
 * Excel 导入结果
 */
export interface ExcelImportResult {
  products: Partial<Product>[];
  errors: string[];
}
