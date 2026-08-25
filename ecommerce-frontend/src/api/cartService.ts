import axiosClient from "./axiosClient";

import type {
  AddToCartRequest,
  CartResponse,
  UpdateCartItemRequest,
} from "../types/cart";

const cartService = {

  /**
   * Get the currently authenticated user's cart.
   */
  async getCart(): Promise<CartResponse> {
    const response =
      await axiosClient.get<CartResponse>("/cart");

    return response.data;
  },

  /**
   * Add a product to the cart.
   */
  async addToCart(
    data: AddToCartRequest
  ): Promise<CartResponse> {

    const response =
      await axiosClient.post<CartResponse>(
        "/cart/items",
        data
      );

    return response.data;
  },

  /**
   * Update the quantity of a cart item.
   */
  async updateCartItem(
    cartItemId: number,
    data: UpdateCartItemRequest
  ): Promise<CartResponse> {

    const response =
      await axiosClient.put<CartResponse>(
        `/cart/items/${cartItemId}`,
        data
      );

    return response.data;
  },

  /**
   * Remove a single item from the cart.
   */
  async removeCartItem(
    cartItemId: number
  ): Promise<CartResponse> {

    const response =
      await axiosClient.delete<CartResponse>(
        `/cart/items/${cartItemId}`
      );

    return response.data;
  },

  /**
   * Remove every item from the cart.
   */
  async clearCart(): Promise<CartResponse> {

    const response =
      await axiosClient.delete<CartResponse>(
        "/cart/clear"
      );

    return response.data;
  },
};

export default cartService;