package com.ayush.ecommerce_backend.dto.product;

import com.ayush.ecommerce_backend.enums.ProductStatus;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductFilterRequest {

    private String keyword;

    private String brand;

    private Long categoryId;

    private ProductStatus status;

    private BigDecimal minPrice;

    private BigDecimal maxPrice;
}
