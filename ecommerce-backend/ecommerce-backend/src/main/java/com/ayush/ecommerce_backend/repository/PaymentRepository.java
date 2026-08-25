package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.Payment;
import com.ayush.ecommerce_backend.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    Optional<Payment> findByOrderIdAndOrderUserId(
            Long orderId,
            Long userId
    );

    Optional<Payment> findByTransactionReference(
            String transactionReference
    );

    Optional<Payment> findByGatewayPaymentId(
            String gatewayPaymentId
    );

    List<Payment> findAllByPaymentStatus(
            PaymentStatus paymentStatus
    );

    boolean existsByTransactionReference(
            String transactionReference
    );

    Optional<Payment> findByOrderOrderNumber(
            String orderNumber
    );
}