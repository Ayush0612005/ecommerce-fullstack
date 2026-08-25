// =====================================================
// ORDER STATUS
// =====================================================

export type OrderStatus =
  | "PLACED"
  | "CONFIRMED"
  | "PACKED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

// =====================================================
// PAYMENT STATUS
// =====================================================

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

// =====================================================
// PAYMENT METHOD
// =====================================================

export type PaymentMethod =
  | "COD"
  | "CARD"
  | "UPI"
  | "NET_BANKING";

// =====================================================
// ORDER ITEM
// =====================================================

export interface OrderItem {

  id: number;

  productId: number;

  productName: string;

  productSku: string;

  productImage: string;

  price: number;

  quantity: number;

  subtotal: number;
}

// =====================================================
// ORDER
// =====================================================

export interface Order {

  // ---------------------------------------------------
  // Basic information
  // ---------------------------------------------------

  id: number;

  orderNumber: string;

  // ---------------------------------------------------
  // Status
  // ---------------------------------------------------

  orderStatus: OrderStatus;

  paymentStatus: PaymentStatus;

  paymentMethod: PaymentMethod;

  // ---------------------------------------------------
  // Dates
  // ---------------------------------------------------

  placedAt: string;

  confirmedAt: string | null;

  packedAt: string | null;

  shippedAt: string | null;

  outForDeliveryAt: string | null;

  deliveredAt: string | null;

  cancelledAt: string | null;

  // ---------------------------------------------------
  // Pricing
  // ---------------------------------------------------

  subtotal: number;

  discount: number;

  appliedCouponCode: string | null;

  shippingCharge: number;

  tax: number;

  totalAmount: number;

  totalItems: number;

  currency: string;

  // ---------------------------------------------------
  // Delivery address snapshot
  // ---------------------------------------------------

  fullName: string;

  phoneNumber: string;

  addressLine1: string;

  addressLine2: string | null;

  landmark: string | null;

  city: string;

  state: string;

  postalCode: string;

  country: string;

  countryCode: string;

  // ---------------------------------------------------
  // Order items
  // ---------------------------------------------------

  items: OrderItem[];
}

// =====================================================
// ORDER PAGINATION
// =====================================================

export interface OrderPage {
  totalElements: number;
  totalPages: number;
  size: number;
  content: Order[];
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface AdminOrderFilters {
  page?: number;
  size?: number;
  sort?: string;
}

// =====================================================
// CHECKOUT / PLACE ORDER REQUEST
// =====================================================

export interface CheckoutRequest {
  addressId: number;
  paymentMethod: PaymentMethod;
  couponCode?: string;
}

export type PlaceOrderRequest = CheckoutRequest;