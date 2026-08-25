package com.ayush.ecommerce_backend.dto.order;

import com.ayush.ecommerce_backend.enums.OrderStatus;
import com.ayush.ecommerce_backend.enums.PaymentMethod;
import com.ayush.ecommerce_backend.enums.PaymentStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponse {

    // =========================
    // Basic Information
    // =========================

    private Long id;

    private String orderNumber;

    private OrderStatus orderStatus;

    private PaymentStatus paymentStatus;

    private PaymentMethod paymentMethod;

    private LocalDateTime placedAt;

    // =========================
    // Pricing
    // =========================

    private BigDecimal subtotal;

    private BigDecimal discount;

    private String appliedCouponCode;

    private BigDecimal shippingCharge;

    private BigDecimal tax;

    private BigDecimal totalAmount;

    private Integer totalItems;

    private String currency;

    // =========================
    // Shipping Address Snapshot
    // =========================

    private String fullName;

    private String phoneNumber;

    private String addressLine1;

    private String addressLine2;

    private String landmark;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private String countryCode;

    // =========================
    // Order Lifecycle
    // =========================

    private LocalDateTime confirmedAt;

    private LocalDateTime packedAt;

    private LocalDateTime shippedAt;

    private LocalDateTime outForDeliveryAt;

    private LocalDateTime deliveredAt;

    private LocalDateTime cancelledAt;

    // =========================
    // Order Items
    // =========================

    private List<OrderItemResponse> items;

}
