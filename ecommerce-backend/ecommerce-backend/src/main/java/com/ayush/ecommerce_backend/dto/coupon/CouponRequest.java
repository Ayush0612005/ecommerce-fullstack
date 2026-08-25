package com.ayush.ecommerce_backend.dto.coupon;

import com.ayush.ecommerce_backend.enums.DiscountType;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponRequest {

    @NotBlank(message = "Coupon code is required.")
    @Size(max = 50)
    private String code;

    @NotBlank(message = "Coupon name is required.")
    @Size(max = 100)
    private String name;

    @NotBlank(message = "Description is required.")
    @Size(max = 300)
    private String description;

    @NotNull(message = "Discount type is required.")
    private DiscountType discountType;

    @NotNull(message = "Discount value is required.")
    @DecimalMin(value = "0.01")
    private BigDecimal discountValue;

    @NotNull(message = "Minimum order amount is required.")
    @DecimalMin(value = "0.00")
    private BigDecimal minimumOrderAmount;

    @NotNull(message = "Maximum discount is required.")
    @DecimalMin(value = "0.00")
    private BigDecimal maximumDiscount;

    @NotNull(message = "Start date is required.")
    private LocalDateTime startDate;

    @NotNull(message = "Expiry date is required.")
    private LocalDateTime expiryDate;

    @NotNull(message = "Usage limit is required.")
    @Min(1)
    private Integer usageLimit;

    @NotNull(message = "Per-user limit is required.")
    @Min(1)
    private Integer perUserLimit;

    @Builder.Default
    private Boolean enabled = true;

}
