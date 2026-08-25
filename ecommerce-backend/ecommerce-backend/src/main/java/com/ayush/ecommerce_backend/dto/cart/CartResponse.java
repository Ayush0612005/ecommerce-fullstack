package com.ayush.ecommerce_backend.dto.cart;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartResponse {

    private Long cartId;

    private BigDecimal totalAmount;

    private Integer totalItems;

    private List<CartItemResponse> items;
}
