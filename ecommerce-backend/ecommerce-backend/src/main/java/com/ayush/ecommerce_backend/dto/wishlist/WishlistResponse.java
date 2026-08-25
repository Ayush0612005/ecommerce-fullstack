package com.ayush.ecommerce_backend.dto.wishlist;

import com.ayush.ecommerce_backend.enums.ProductStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistResponse {

    private Long wishlistId;

    private Long productId;

    private String productName;

    private String productSku;

    private String brand;

    private BigDecimal price;

    private BigDecimal discountPrice;

    private ProductStatus status;

    private Integer stockQuantity;

    private String imageUrl;

    private LocalDateTime addedAt;

}