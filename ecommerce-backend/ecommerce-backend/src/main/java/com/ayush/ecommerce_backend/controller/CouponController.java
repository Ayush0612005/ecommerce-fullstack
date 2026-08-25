package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.coupon.CouponRequest;
import com.ayush.ecommerce_backend.dto.coupon.CouponResponse;
import com.ayush.ecommerce_backend.dto.coupon.CouponValidationRequest;
import com.ayush.ecommerce_backend.dto.coupon.CouponValidationResponse;
import com.ayush.ecommerce_backend.service.CouponService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1")
@SecurityRequirement(name = "bearerAuth")
public class CouponController {

    private final CouponService couponService;

    // =====================================================
    // Admin APIs
    // =====================================================

    @PostMapping("/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public CouponResponse createCoupon(
            @Valid @RequestBody CouponRequest request) {

        return couponService.createCoupon(request);
    }

    @PutMapping("/admin/coupons/{couponId}")
    @PreAuthorize("hasRole('ADMIN')")
    public CouponResponse updateCoupon(
            @PathVariable Long couponId,
            @Valid @RequestBody CouponRequest request) {

        return couponService.updateCoupon(
                couponId,
                request
        );
    }

    @DeleteMapping("/admin/coupons/{couponId}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCoupon(
            @PathVariable Long couponId) {

        couponService.deleteCoupon(couponId);
    }

    @GetMapping("/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public List<CouponResponse> getAllCoupons() {

        return couponService.getAllCoupons();
    }

    @GetMapping("/admin/coupons/{couponId}")
    @PreAuthorize("hasRole('ADMIN')")
    public CouponResponse getCoupon(
            @PathVariable Long couponId) {

        return couponService.getCoupon(couponId);
    }

    // =====================================================
    // Customer APIs
    // =====================================================

    @PostMapping("/coupons/validate")
    public CouponValidationResponse validateCoupon(
            @Valid @RequestBody CouponValidationRequest request) {

        return couponService.validateCoupon(
                request.getCouponCode(),
                request.getCartAmount()
        );
    }
}
