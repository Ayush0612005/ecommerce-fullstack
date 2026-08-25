// =====================================================
// CATEGORY
// =====================================================

export interface Category {
  id: number;
  name: string;
  description: string;
}


// =====================================================
// CATEGORY REQUEST
// =====================================================

export interface CategoryRequest {
  name: string;
  description: string;
}