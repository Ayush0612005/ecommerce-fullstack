package com.ayush.ecommerce_backend.dto.cart;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItemResponse {

    private Long cartItemId;

    private Long productId;

    private String productName;

    private String primaryImage;

    private BigDecimal price;

    private Integer quantity;

    private BigDecimal subtotal;
}
