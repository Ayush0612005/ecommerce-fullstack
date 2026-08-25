package com.ayush.ecommerce_backend.entity;

import com.ayush.ecommerce_backend.entity.base.BaseEntity;
import com.ayush.ecommerce_backend.enums.PaymentGateway;
import com.ayush.ecommerce_backend.enums.PaymentMethod;
import com.ayush.ecommerce_backend.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "payments",
        indexes = {
                @Index(name = "idx_payment_status", columnList = "paymentStatus"),
                @Index(name = "idx_gateway_payment_id", columnList = "gatewayPaymentId"),
                @Index(name = "idx_transaction_reference", columnList = "transactionReference")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // =====================================================
    // Order
    // =====================================================

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "order_id",
            nullable = false,
            unique = true
    )
    private Order order;

    // =====================================================
    // Amount
    // =====================================================

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 3)
    private String currency;

    // =====================================================
    // Payment Details
    // =====================================================

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PaymentGateway paymentGateway = PaymentGateway.NONE;

    // =====================================================
    // Gateway Details
    // =====================================================

    @Column(length = 100)
    private String gatewayOrderId;

    @Column(length = 100)
    private String gatewayPaymentId;

    @Column(length = 255)
    private String gatewaySignature;

    @Column(length = 100, unique = true)
    private String transactionReference;

    @Column(length = 500)
    private String failureReason;

    // =====================================================
    // Timestamps
    // =====================================================

    private LocalDateTime paidAt;

    private LocalDateTime refundedAt;

}
