package com.ayush.ecommerce_backend.dto.order;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItemResponse {

    // =========================
    // Identifiers
    // =========================

    private Long id;

    private Long productId;

    // =========================
    // Product Snapshot
    // =========================

    private String productName;

    private String productSku;

    private String productImage;

    // =========================
    // Pricing
    // =========================

    private BigDecimal price;

    private Integer quantity;

    private BigDecimal subtotal;

}