package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.payment.PaymentResponse;
import com.ayush.ecommerce_backend.entity.Order;
import com.ayush.ecommerce_backend.entity.Payment;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.enums.PaymentGateway;
import com.ayush.ecommerce_backend.enums.PaymentStatus;
import com.ayush.ecommerce_backend.exception.OrderNotFoundException;
import com.ayush.ecommerce_backend.exception.OrderOperationException;
import com.ayush.ecommerce_backend.exception.PaymentNotFoundException;
import com.ayush.ecommerce_backend.mapper.PaymentMapper;
import com.ayush.ecommerce_backend.repository.OrderRepository;
import com.ayush.ecommerce_backend.repository.PaymentRepository;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import com.ayush.ecommerce_backend.service.PaymentReferenceGenerator;
import com.ayush.ecommerce_backend.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final PaymentMapper paymentMapper;
    private final PaymentReferenceGenerator paymentReferenceGenerator;
    private final CurrentUserService currentUserService;

    // =====================================================
    // Create Payment
    // =====================================================

    @Override
    public void createPayment(Order order) {

        if (paymentRepository.findByOrderId(order.getId()).isPresent()) {
            throw new OrderOperationException(
                    "Payment already exists for this order."
            );
        }

        Payment payment = Payment.builder()
                .order(order)
                .amount(order.getTotalAmount())
                .currency(order.getCurrency())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .paymentGateway(PaymentGateway.NONE)
                .transactionReference(
                        paymentReferenceGenerator.generate()
                )
                .build();

        paymentRepository.save(payment);
    }

    // =====================================================
    // Get Payment
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentByOrderId(Long orderId) {

        User currentUser = currentUserService.getCurrentUser();

        Payment payment;

        if (currentUser.getRole().name().equals("ADMIN")) {

            payment = paymentRepository
                    .findByOrderId(orderId)
                    .orElseThrow(() ->
                            new PaymentNotFoundException(
                                    "Payment not found for order: " + orderId
                            )
                    );

        } else {

            payment = paymentRepository
                    .findByOrderIdAndOrderUserId(
                            orderId,
                            currentUser.getId()
                    )
                    .orElseThrow(() ->
                            new PaymentNotFoundException(
                                    "Payment not found for order: " + orderId
                            )
                    );
        }

        return paymentMapper.toPaymentResponse(payment);
    }

    // =====================================================
    // Mark Payment As Paid
    // =====================================================

    @Override
    public PaymentResponse markPaymentAsPaid(Long orderId) {

        Payment payment = getPaymentEntity(orderId);

        if (payment.getPaymentStatus() == PaymentStatus.PAID) {
            throw new OrderOperationException(
                    "Payment is already marked as paid."
            );
        }

        if (payment.getPaymentStatus() == PaymentStatus.REFUNDED) {
            throw new OrderOperationException(
                    "Refunded payment cannot be marked as paid."
            );
        }

        payment.setPaymentStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());

        Order order = payment.getOrder();
        order.setPaymentStatus(PaymentStatus.PAID);

        paymentRepository.save(payment);
        orderRepository.save(order);

        return paymentMapper.toPaymentResponse(payment);
    }

    // =====================================================
    // Mark Payment As Failed
    // =====================================================

    @Override
    public PaymentResponse markPaymentAsFailed(
            Long orderId,
            String reason) {

        Payment payment = getPaymentEntity(orderId);

        if (payment.getPaymentStatus() == PaymentStatus.PAID) {
            throw new OrderOperationException(
                    "Paid payment cannot be marked as failed."
            );
        }

        if (payment.getPaymentStatus() == PaymentStatus.REFUNDED) {
            throw new OrderOperationException(
                    "Refunded payment cannot be marked as failed."
            );
        }

        payment.setPaymentStatus(PaymentStatus.FAILED);
        payment.setFailureReason(reason);

        Order order = payment.getOrder();
        order.setPaymentStatus(PaymentStatus.FAILED);

        paymentRepository.save(payment);
        orderRepository.save(order);

        return paymentMapper.toPaymentResponse(payment);
    }

    // =====================================================
    // Refund Payment
    // =====================================================

    @Override
    public PaymentResponse refundPayment(Long orderId) {

        Payment payment = getPaymentEntity(orderId);

        if (payment.getPaymentStatus() != PaymentStatus.PAID) {
            throw new OrderOperationException(
                    "Only paid payments can be refunded."
            );
        }

        payment.setPaymentStatus(PaymentStatus.REFUNDED);
        payment.setRefundedAt(LocalDateTime.now());

        Order order = payment.getOrder();
        order.setPaymentStatus(PaymentStatus.REFUNDED);

        paymentRepository.save(payment);
        orderRepository.save(order);

        return paymentMapper.toPaymentResponse(payment);
    }

    // =====================================================
    // Internal Payment Lookup
    // =====================================================

    private Payment getPaymentEntity(Long orderId) {

        return paymentRepository
                .findByOrderId(orderId)
                .orElseThrow(() ->
                        new PaymentNotFoundException(
                                "Payment not found for order: " + orderId
                        )
                );
    }
}