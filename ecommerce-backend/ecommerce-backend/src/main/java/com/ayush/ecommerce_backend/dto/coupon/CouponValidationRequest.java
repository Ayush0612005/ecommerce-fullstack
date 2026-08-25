package com.ayush.ecommerce_backend.dto.coupon;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponValidationRequest {

    @NotBlank
    private String couponCode;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal cartAmount;

}
