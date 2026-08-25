export interface ProductImageRequest {
  imageUrl: string;
  primaryImage: boolean;
  displayOrder: number;
}

export interface ProductRequest {
  name: string;
  description: string;
  sku: string;
  brand: string;
  price: number;
  discountPrice?: number | null;
  stockQuantity: number;
  categoryId: number;
  images?: ProductImageRequest[];
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  primaryImage: boolean;
  displayOrder: number;
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string;
  sku: string;
  brand: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  status: "ACTIVE" | "OUT_OF_STOCK" | "DISCONTINUED";
  categoryName: string;
  images: ProductImage[];
}

export interface ProductFilters {
  keyword?: string;
  brand?: string;
  categoryId?: number;
  status?: "ACTIVE" | "OUT_OF_STOCK" | "DISCONTINUED";
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}

/**
 * Response returned by GET /api/products
 */
export interface ProductPage {
  totalElements: number;
  totalPages: number;
  size: number;
  content: ProductResponse[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}