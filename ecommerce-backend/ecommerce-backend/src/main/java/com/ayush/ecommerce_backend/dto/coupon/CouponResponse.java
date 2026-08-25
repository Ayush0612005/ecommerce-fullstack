package com.ayush.ecommerce_backend.dto.coupon;

import com.ayush.ecommerce_backend.enums.DiscountType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponResponse {

    private Long id;

    private String code;

    private String name;

    private String description;

    private DiscountType discountType;

    private BigDecimal discountValue;

    private BigDecimal minimumOrderAmount;

    private BigDecimal maximumDiscount;

    private LocalDateTime startDate;

    private LocalDateTime expiryDate;

    private Boolean enabled;

    private Integer usageLimit;

    private Integer usedCount;

    private Integer perUserLimit;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}