import axiosClient from "./axiosClient";

import type {
  CouponRequest,
  CouponResponse,
  CouponValidationRequest,
  CouponValidationResponse,
} from "../types/coupon";

const couponService = {

  // =====================================================
  // GET ALL COUPONS (ADMIN)
  // GET /api/v1/admin/coupons
  // =====================================================

  async getAllCoupons(): Promise<CouponResponse[]> {

    const response =
      await axiosClient.get<CouponResponse[]>(
        "/v1/admin/coupons"
      );

    return response.data;
  },

  // =====================================================
  // GET COUPON BY ID (ADMIN)
  // GET /api/v1/admin/coupons/{id}
  // =====================================================

  async getCoupon(
    couponId: number
  ): Promise<CouponResponse> {

    const response =
      await axiosClient.get<CouponResponse>(
        `/v1/admin/coupons/${couponId}`
      );

    return response.data;
  },

  // =====================================================
  // CREATE COUPON (ADMIN)
  // POST /api/v1/admin/coupons
  // =====================================================

  async createCoupon(
    data: CouponRequest
  ): Promise<CouponResponse> {

    const response =
      await axiosClient.post<CouponResponse>(
        "/v1/admin/coupons",
        data
      );

    return response.data;
  },

  // =====================================================
  // UPDATE COUPON (ADMIN)
  // PUT /api/v1/admin/coupons/{id}
  // =====================================================

  async updateCoupon(
    couponId: number,
    data: CouponRequest
  ): Promise<CouponResponse> {

    const response =
      await axiosClient.put<CouponResponse>(
        `/v1/admin/coupons/${couponId}`,
        data
      );

    return response.data;
  },

  // =====================================================
  // DELETE COUPON (ADMIN)
  // DELETE /api/v1/admin/coupons/{id}
  // =====================================================

  async deleteCoupon(
    couponId: number
  ): Promise<void> {

    await axiosClient.delete(
      `/v1/admin/coupons/${couponId}`
    );
  },

  // =====================================================
  // VALIDATE COUPON (CUSTOMER)
  // POST /api/v1/coupons/validate
  // =====================================================

  async validateCoupon(
    data: CouponValidationRequest
  ): Promise<CouponValidationResponse> {

    const response =
      await axiosClient.post<CouponValidationResponse>(
        "/v1/coupons/validate",
        data
      );

    return response.data;
  },

};

export default couponService;
