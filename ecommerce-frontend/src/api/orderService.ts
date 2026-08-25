import axiosClient from "./axiosClient";

import type {
  AdminOrderFilters,
  CheckoutRequest,
  Order,
  OrderPage,
  OrderStatus,
  PaymentMethod,
} from "../types/order";

export type { CheckoutRequest, PaymentMethod };

// =====================================================
// ORDER SERVICE
// =====================================================

const orderService = {

  // ===================================================
  // GET MY ORDERS
  // ===================================================

  async getMyOrders(): Promise<Order[]> {

    const response =
      await axiosClient.get<Order[]>(
        "/v1/orders"
      );

    return response.data;
  },

  // ===================================================
  // GET ORDER BY ID
  // ===================================================

  async getOrder(
    orderId: number
  ): Promise<Order> {

    const response =
      await axiosClient.get<Order>(
        `/v1/orders/${orderId}`
      );

    return response.data;
  },

  // ===================================================
  // GET ORDER BY ID
  // Alias
  // ===================================================

  async getOrderById(
    orderId: number
  ): Promise<Order> {

    return this.getOrder(orderId);
  },

  // ===================================================
  // CHECKOUT
  // ===================================================

  async checkout(
    data: CheckoutRequest
  ): Promise<Order> {

    const response =
      await axiosClient.post<Order>(
        "/v1/orders/checkout",
        data
      );

    return response.data;
  },

  // ===================================================
  // CANCEL ORDER
  // ===================================================

  async cancelOrder(
    orderId: number
  ): Promise<Order> {

    const response =
      await axiosClient.patch<Order>(
        `/v1/orders/${orderId}/cancel`
      );

    return response.data;
  },

  // ===================================================
  // UPDATE ORDER STATUS (ADMIN)
  // ===================================================

  async updateOrderStatus(
    orderId: number,
    status: OrderStatus
  ): Promise<Order> {

    const response =
      await axiosClient.patch<Order>(
        `/v1/orders/${orderId}/status`,
        {
          orderStatus: status,
        }
      );

    return response.data;
  },

  // ===================================================
  // GET ALL ORDERS (ADMIN)
  // ===================================================

  async getAllOrders(
    filters: AdminOrderFilters = {}
  ): Promise<OrderPage> {

    const response =
      await axiosClient.get<OrderPage>(
        "/v1/admin/orders",
        {
          params: filters,
        }
      );

    return response.data;
  },

  // ===================================================
  // GET ORDER BY ID (ADMIN)
  // ===================================================

  async getAdminOrderById(
    orderId: number
  ): Promise<Order> {

    const response =
      await axiosClient.get<Order>(
        `/v1/admin/orders/${orderId}`
      );

    return response.data;
  },

  // ===================================================
  // CHANGE SHIPPING ADDRESS
  // ===================================================

  async changeShippingAddress(
    orderId: number,
    addressId: number
  ): Promise<Order> {

    const response =
      await axiosClient.patch<Order>(
        `/v1/orders/${orderId}/address/${addressId}`
      );

    return response.data;
  },

};

export default orderService;