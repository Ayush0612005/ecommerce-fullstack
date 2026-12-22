package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.coupon.CouponValidationResponse;
import com.ayush.ecommerce_backend.entity.Coupon;
import com.ayush.ecommerce_backend.entity.Order;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.enums.DiscountType;
import com.ayush.ecommerce_backend.exception.CouponNotFoundException;
import com.ayush.ecommerce_backend.exception.CouponValidationException;
import com.ayush.ecommerce_backend.mapper.CouponMapper;
import com.ayush.ecommerce_backend.repository.CouponRepository;
import com.ayush.ecommerce_backend.repository.CouponUsageRepository;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CouponServiceImplTest {

    @Mock
    private CouponRepository couponRepository;

    @Mock
    private CouponUsageRepository couponUsageRepository;

    @Mock
    private CouponMapper couponMapper;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private CouponServiceImpl couponService;

    private Coupon coupon;
    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(7L);

        coupon = Coupon.builder()
                .id(1L)
                .code("SAVE10")
                .discountType(DiscountType.PERCENTAGE)
                .discountValue(new BigDecimal("10"))
                .minimumOrderAmount(new BigDecimal("500"))
                .maximumDiscount(new BigDecimal("200"))
                .startDate(LocalDateTime.now().minusDays(1))
                .expiryDate(LocalDateTime.now().plusDays(1))
                .usageLimit(100)
                .perUserLimit(1)
                .build();

        lenient().when(currentUserService.getCurrentUser()).thenReturn(user);
        lenient().when(couponRepository.findByCodeIgnoreCaseAndEnabledTrueAndDeletedFalse("SAVE10"))
                .thenReturn(Optional.of(coupon));
    }

    @Test
    void percentageDiscountIsTakenFromTheCart() {
        CouponValidationResponse response =
                couponService.validateCoupon(" save10 ", new BigDecimal("1000"));

        assertEquals(new BigDecimal("100.00"), response.getDiscount());
        assertEquals(new BigDecimal("900.00"), response.getFinalAmount());
    }

    @Test
    void percentageDiscountStopsAtTheMaximum() {
        assertEquals(new BigDecimal("200.00"), discountFor("5000"));
    }

    @Test
    void flatDiscountNeverExceedsTheCart() {
        coupon.setDiscountType(DiscountType.FLAT);
        coupon.setDiscountValue(new BigDecimal("800"));

        assertEquals(new BigDecimal("600.00"), discountFor("600"));
    }

    @Test
    void cartBelowTheMinimumIsRejected() {
        assertRejected("499.99");
    }

    @Test
    void expiredCouponIsRejected() {
        coupon.setExpiryDate(LocalDateTime.now().minusMinutes(1));

        assertRejected("1000");
    }

    @Test
    void couponThatHasNotStartedIsRejected() {
        coupon.setStartDate(LocalDateTime.now().plusHours(1));

        assertRejected("1000");
    }

    @Test
    void usedUpCouponIsRejected() {
        coupon.setUsedCount(100);

        assertRejected("1000");
    }

    @Test
    void userOverThePersonalLimitIsRejected() {
        when(couponUsageRepository.countByCouponIdAndUserId(1L, 7L)).thenReturn(1L);

        assertRejected("1000");
    }

    @Test
    void unknownCouponIsNotFound() {
        assertThrows(CouponNotFoundException.class,
                () -> couponService.calculateDiscount("NOPE", new BigDecimal("1000")));
    }

    @Test
    void recordingAnOrderCountsTheUse() {
        when(couponRepository.findByIdAndDeletedFalse(1L)).thenReturn(Optional.of(coupon));
        Order order = new Order();
        order.setCoupon(coupon);
        order.setUser(user);

        couponService.recordCouponUsage(order);

        assertEquals(1, coupon.getUsedCount());
        verify(couponUsageRepository).save(any());
    }

    @Test
    void orderWithoutACouponRecordsNothing() {
        couponService.recordCouponUsage(new Order());

        verify(couponUsageRepository, never()).save(any());
    }

    private BigDecimal discountFor(String cartAmount) {
        return couponService.calculateDiscount("SAVE10", new BigDecimal(cartAmount));
    }

    private void assertRejected(String cartAmount) {
        assertThrows(CouponValidationException.class, () -> discountFor(cartAmount));
    }
}
