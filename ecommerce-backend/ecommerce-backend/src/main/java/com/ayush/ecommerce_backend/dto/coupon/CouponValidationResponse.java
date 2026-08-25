package com.ayush.ecommerce_backend.dto.coupon;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponValidationResponse {

    private Boolean valid;

    private String message;

    private String couponCode;

    private BigDecimal originalAmount;

    private BigDecimal discount;

    private BigDecimal finalAmount;

}
