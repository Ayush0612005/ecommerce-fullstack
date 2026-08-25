package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.coupon.CouponRequest;
import com.ayush.ecommerce_backend.dto.coupon.CouponResponse;
import com.ayush.ecommerce_backend.dto.coupon.CouponValidationResponse;
import com.ayush.ecommerce_backend.entity.Order;

import java.math.BigDecimal;
import java.util.List;

public interface CouponService {

    CouponResponse createCoupon(CouponRequest request);

    CouponResponse updateCoupon(
            Long couponId,
            CouponRequest request
    );

    void deleteCoupon(Long couponId);

    CouponResponse getCoupon(Long couponId);

    List<CouponResponse> getAllCoupons();

    CouponValidationResponse validateCoupon(
            String couponCode,
            BigDecimal cartAmount
    );

    BigDecimal calculateDiscount(
            String couponCode,
            BigDecimal cartAmount
    );

    void recordCouponUsage(
            Order order
    );

}
