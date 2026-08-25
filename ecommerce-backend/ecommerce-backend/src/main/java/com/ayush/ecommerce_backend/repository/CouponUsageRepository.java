package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.CouponUsage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CouponUsageRepository
        extends JpaRepository<CouponUsage, Long> {

    long countByCouponIdAndUserId(
            Long couponId,
            Long userId
    );
    long countByCouponId(Long couponId);
}