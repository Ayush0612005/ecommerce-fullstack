//package com.ayush.ecommerce_backend.service.impl;

package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.coupon.CouponRequest;
import com.ayush.ecommerce_backend.dto.coupon.CouponResponse;
import com.ayush.ecommerce_backend.dto.coupon.CouponValidationResponse;
import com.ayush.ecommerce_backend.entity.Coupon;
import com.ayush.ecommerce_backend.entity.CouponUsage;
import com.ayush.ecommerce_backend.entity.Order;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.enums.DiscountType;
import com.ayush.ecommerce_backend.exception.CouponAlreadyExistsException;
import com.ayush.ecommerce_backend.exception.CouponNotFoundException;
import com.ayush.ecommerce_backend.exception.CouponValidationException;
import com.ayush.ecommerce_backend.mapper.CouponMapper;
import com.ayush.ecommerce_backend.repository.CouponRepository;
import com.ayush.ecommerce_backend.repository.CouponUsageRepository;
import com.ayush.ecommerce_backend.service.CouponService;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CouponServiceImpl implements CouponService {

    private final CouponRepository couponRepository;
    private final CouponUsageRepository couponUsageRepository;
    private final CouponMapper couponMapper;
    private final CurrentUserService currentUserService;

    // =====================================================
    // Create Coupon
    // =====================================================

    @Override
    public CouponResponse createCoupon(CouponRequest request) {

        String normalizedCode = normalizeCode(request.getCode());

        if (couponRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new CouponAlreadyExistsException(
                    "Coupon code already exists."
            );
        }

        validateCouponDates(request);
        validateDiscountConfiguration(request);

        Coupon coupon = couponMapper.toEntity(request);

        coupon.setCode(normalizedCode);
        coupon.setUsedCount(0);
        coupon.setDeleted(false);

        if (coupon.getEnabled() == null) {
            coupon.setEnabled(true);
        }

        Coupon savedCoupon = couponRepository.save(coupon);

        return couponMapper.toResponse(savedCoupon);
    }

    // =====================================================
    // Update Coupon
    // =====================================================

    @Override
    public CouponResponse updateCoupon(
            Long couponId,
            CouponRequest request) {

        Coupon coupon = getCouponEntity(couponId);

        String normalizedCode = normalizeCode(request.getCode());

        if (!coupon.getCode().equalsIgnoreCase(normalizedCode)
                && couponRepository.existsByCodeIgnoreCase(normalizedCode)) {

            throw new CouponAlreadyExistsException(
                    "Coupon code already exists."
            );
        }

        validateCouponDates(request);
        validateDiscountConfiguration(request);

        couponMapper.updateEntity(request, coupon);

        coupon.setCode(normalizedCode);

        if (coupon.getEnabled() == null) {
            coupon.setEnabled(true);
        }

        Coupon updatedCoupon = couponRepository.save(coupon);

        return couponMapper.toResponse(updatedCoupon);
    }

    // =====================================================
    // Soft Delete
    // =====================================================

    @Override
    public void deleteCoupon(Long couponId) {

        Coupon coupon = getCouponEntity(couponId);

        coupon.setDeleted(true);
        coupon.setEnabled(false);

        couponRepository.save(coupon);
    }

    // =====================================================
    // Get Coupon
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public CouponResponse getCoupon(Long couponId) {

        return couponMapper.toResponse(
                getCouponEntity(couponId)
        );
    }

    // =====================================================
    // Get All Coupons
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons() {

        return couponRepository
                .findAllByDeletedFalseOrderByCreatedAtDesc()
                .stream()
                .map(couponMapper::toResponse)
                .toList();
    }

    // =====================================================
    // Validate Coupon
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public CouponValidationResponse validateCoupon(
            String couponCode,
            BigDecimal cartAmount) {

        validateCartAmount(cartAmount);

        Coupon coupon = getActiveCoupon(couponCode);

        validateCouponDates(coupon);
        validateMinimumOrderAmount(coupon, cartAmount);
        validateUsageLimit(coupon);
        validatePerUserUsage(coupon);

        BigDecimal discount = calculateDiscountAmount(
                coupon,
                cartAmount
        );

        BigDecimal finalAmount = cartAmount
                .subtract(discount)
                .max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        return CouponValidationResponse.builder()
                .valid(true)
                .message("Coupon applied successfully.")
                .couponCode(coupon.getCode())
                .originalAmount(cartAmount)
                .discount(discount)
                .finalAmount(finalAmount)
                .build();
    }

    // =====================================================
    // Calculate Discount
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public BigDecimal calculateDiscount(
            String couponCode,
            BigDecimal cartAmount) {

        validateCartAmount(cartAmount);

        Coupon coupon = getActiveCoupon(couponCode);

        validateCouponDates(coupon);
        validateMinimumOrderAmount(coupon, cartAmount);
        validateUsageLimit(coupon);
        validatePerUserUsage(coupon);

        return calculateDiscountAmount(
                coupon,
                cartAmount
        );
    }

    // =====================================================
    // Discount Calculation
    // =====================================================

    private BigDecimal calculateDiscountAmount(
            Coupon coupon,
            BigDecimal cartAmount) {

        BigDecimal discount;

        if (coupon.getDiscountType() == DiscountType.FLAT) {

            discount = coupon.getDiscountValue();

        } else if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {

            discount = cartAmount
                    .multiply(coupon.getDiscountValue())
                    .divide(
                            BigDecimal.valueOf(100),
                            2,
                            RoundingMode.HALF_UP
                    );

        } else {

            throw new CouponValidationException(
                    "Unsupported discount type."
            );
        }

        // Never discount more than the cart amount
        discount = discount.min(cartAmount);

        // Maximum discount applies primarily to percentage coupons
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE
                && coupon.getMaximumDiscount() != null
                && coupon.getMaximumDiscount()
                .compareTo(BigDecimal.ZERO) > 0) {

            discount = discount.min(
                    coupon.getMaximumDiscount()
            );
        }

        return discount
                .max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
    }

    // =====================================================
    // Coupon Validation
    // =====================================================

    private Coupon getActiveCoupon(String couponCode) {

        if (couponCode == null || couponCode.isBlank()) {
            throw new CouponValidationException(
                    "Coupon code is required."
            );
        }

        return couponRepository
                .findByCodeIgnoreCaseAndEnabledTrueAndDeletedFalse(
                        normalizeCode(couponCode)
                )
                .orElseThrow(() ->
                        new CouponNotFoundException(
                                "Coupon not found."
                        )
                );
    }

    private void validateCouponDates(Coupon coupon) {

        LocalDateTime now = LocalDateTime.now();

        if (coupon.getStartDate().isAfter(now)) {

            throw new CouponValidationException(
                    "Coupon is not active yet."
            );
        }

        if (coupon.getExpiryDate().isBefore(now)) {

            throw new CouponValidationException(
                    "Coupon has expired."
            );
        }
    }

    private void validateCouponDates(CouponRequest request) {

        if (request.getStartDate()
                .isAfter(request.getExpiryDate())) {

            throw new CouponValidationException(
                    "Coupon start date must be before expiry date."
            );
        }
    }

    private void validateMinimumOrderAmount(
            Coupon coupon,
            BigDecimal cartAmount) {

        if (cartAmount.compareTo(
                coupon.getMinimumOrderAmount()
        ) < 0) {

            throw new CouponValidationException(
                    "Minimum order amount is ₹"
                            + coupon.getMinimumOrderAmount()
            );
        }
    }

    private void validateUsageLimit(Coupon coupon) {

        if (coupon.getUsedCount()
                >= coupon.getUsageLimit()) {

            throw new CouponValidationException(
                    "Coupon usage limit exceeded."
            );
        }
    }

    private void validatePerUserUsage(Coupon coupon) {

        User currentUser =
                currentUserService.getCurrentUser();

        long usageCount =
                couponUsageRepository
                        .countByCouponIdAndUserId(
                                coupon.getId(),
                                currentUser.getId()
                        );

        if (usageCount >= coupon.getPerUserLimit()) {

            throw new CouponValidationException(
                    "You have already used this coupon the maximum number of times."
            );
        }
    }

    // =====================================================
    // Coupon Usage
    // =====================================================

    @Override
    public void recordCouponUsage(Order order) {

        if (order.getCoupon() == null) {
            return;
        }

        Coupon coupon = getCouponEntity(
                order.getCoupon().getId()
        );

        // Defensive check
        if (coupon.getUsedCount()
                >= coupon.getUsageLimit()) {

            throw new CouponValidationException(
                    "Coupon usage limit exceeded."
            );
        }

        validatePerUserUsage(coupon);

        coupon.setUsedCount(
                coupon.getUsedCount() + 1
        );

        CouponUsage couponUsage = CouponUsage.builder()
                .coupon(coupon)
                .user(order.getUser())
                .order(order)
                .discountApplied(order.getDiscount())
                .build();

        couponUsageRepository.save(couponUsage);

        couponRepository.save(coupon);
    }

    // =====================================================
    // Validation Helpers
    // =====================================================

    private void validateCartAmount(BigDecimal cartAmount) {

        if (cartAmount == null
                || cartAmount.compareTo(BigDecimal.ZERO) < 0) {

            throw new CouponValidationException(
                    "Cart amount must be zero or greater."
            );
        }
    }

    private void validateDiscountConfiguration(
            CouponRequest request) {

        if (request.getDiscountType() == DiscountType.PERCENTAGE
                && request.getDiscountValue()
                .compareTo(BigDecimal.valueOf(100)) > 0) {

            throw new CouponValidationException(
                    "Percentage discount cannot exceed 100%."
            );
        }

        if (request.getMaximumDiscount()
                .compareTo(BigDecimal.ZERO) < 0) {

            throw new CouponValidationException(
                    "Maximum discount cannot be negative."
            );
        }
    }

    private String normalizeCode(String code) {

        return code.trim().toUpperCase();
    }

    private Coupon getCouponEntity(Long couponId) {

        return couponRepository
                .findByIdAndDeletedFalse(couponId)
                .orElseThrow(() ->
                        new CouponNotFoundException(
                                "Coupon not found."
                        )
                );
    }
}
