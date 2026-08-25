package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.payment.PaymentResponse;
import com.ayush.ecommerce_backend.entity.Order;

public interface PaymentService {

    void createPayment(Order order);

    PaymentResponse getPaymentByOrderId(Long orderId);

    PaymentResponse markPaymentAsPaid(Long orderId);

    PaymentResponse markPaymentAsFailed(
            Long orderId,
            String reason
    );

    PaymentResponse refundPayment(Long orderId);
}