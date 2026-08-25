// =====================================================
// DISCOUNT TYPE
// =====================================================

export type DiscountType = "PERCENTAGE" | "FLAT";

// =====================================================
// COUPON REQUEST (CREATE / UPDATE)
// =====================================================

export interface CouponRequest {
  code: string;
  name: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount: number;
  maximumDiscount: number;
  startDate: string;
  expiryDate: string;
  usageLimit: number;
  perUserLimit: number;
  enabled?: boolean;
}

// =====================================================
// COUPON RESPONSE
// =====================================================

export interface CouponResponse {
  id: number;
  code: string;
  name: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount: number;
  maximumDiscount: number;
  startDate: string;
  expiryDate: string;
  enabled: boolean;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  createdAt: string;
  updatedAt: string;
}

// =====================================================
// COUPON TYPE ALIAS
// =====================================================

export type Coupon = CouponResponse;

// =====================================================
// COUPON VALIDATION
// =====================================================

export interface CouponValidationRequest {
  couponCode: string;
  cartAmount: number;
}

export interface CouponValidationResponse {
  valid: boolean;
  message: string;
  couponCode: string;
  originalAmount: number;
  discount: number;
  finalAmount: number;
}
