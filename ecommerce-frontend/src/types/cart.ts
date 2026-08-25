export interface CartItem {
    cartItemId: number;
    productId: number;
    productName: string;
    primaryImage: string;
    price: number;
    quantity: number;
    subtotal: number;
  }
  
  export interface CartResponse {
    cartId: number;
    totalAmount: number;
    totalItems: number;
    items: CartItem[];
  }
  
  export interface AddToCartRequest {
    productId: number;
    quantity: number;
  }
  
  export interface UpdateCartItemRequest {
    quantity: number;
  }