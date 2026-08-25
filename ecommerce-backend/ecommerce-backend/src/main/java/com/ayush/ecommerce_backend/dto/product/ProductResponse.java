package com.ayush.ecommerce_backend.dto.product;

import com.ayush.ecommerce_backend.dto.productimage.ProductImageResponse;
import com.ayush.ecommerce_backend.enums.ProductStatus;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponse {

    private List<ProductImageResponse> images;

    private Long id;

    private String name;

    private String description;

    private String sku;

    private String brand;

    private BigDecimal price;

    private BigDecimal discountPrice;

    private Integer stockQuantity;

    private ProductStatus status;

    private String categoryName;
}
