package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CouponRepository extends JpaRepository<Coupon, Long> {

    Optional<Coupon> findByCodeIgnoreCase(String code);

    boolean existsByCodeIgnoreCase(String code);

    Optional<Coupon> findByCodeIgnoreCaseAndEnabledTrueAndDeletedFalse(String code);

    Optional<Coupon> findByIdAndDeletedFalse(Long id);

    List<Coupon> findAllByDeletedFalseOrderByCreatedAtDesc();

}
