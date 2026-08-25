package com.ayush.ecommerce_backend.dto.payment;

import com.ayush.ecommerce_backend.enums.PaymentGateway;
import com.ayush.ecommerce_backend.enums.PaymentMethod;
import com.ayush.ecommerce_backend.enums.PaymentStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentResponse {

    // ==========================================
    // Basic Information
    // ==========================================

    private Long id;

    private Long orderId;

    private String orderNumber;

    // ==========================================
    // Payment Information
    // ==========================================

    private BigDecimal amount;

    private String currency;

    private PaymentMethod paymentMethod;

    private PaymentStatus paymentStatus;

    private PaymentGateway paymentGateway;

    // ==========================================
    // Transaction Details
    // ==========================================

    private String transactionReference;

    private String gatewayOrderId;

    private String gatewayPaymentId;

    // ==========================================
    // Failure Information
    // ==========================================

    private String failureReason;

    // ==========================================
    // Timestamps
    // ==========================================

    private LocalDateTime paidAt;

    private LocalDateTime refundedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

}