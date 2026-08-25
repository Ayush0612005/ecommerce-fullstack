package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.payment.PaymentResponse;
import com.ayush.ecommerce_backend.service.PaymentService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    // =====================================================
    // Customer
    // =====================================================

    @GetMapping("/order/{orderId}")
    @ResponseStatus(HttpStatus.OK)
    public PaymentResponse getPaymentByOrderId(
            @PathVariable Long orderId
    ) {

        return paymentService.getPaymentByOrderId(orderId);
    }

    // =====================================================
    // Admin / Payment Processing
    // =====================================================

    @PatchMapping("/order/{orderId}/paid")
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse markPaymentAsPaid(
            @PathVariable Long orderId
    ) {

        return paymentService.markPaymentAsPaid(orderId);
    }

    @PatchMapping("/order/{orderId}/failed")
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse markPaymentAsFailed(
            @PathVariable Long orderId,
            @RequestParam String reason
    ) {

        return paymentService.markPaymentAsFailed(
                orderId,
                reason
        );
    }

    @PatchMapping("/order/{orderId}/refund")
    @ResponseStatus(HttpStatus.OK)
    @PreAuthorize("hasRole('ADMIN')")
    public PaymentResponse refundPayment(
            @PathVariable Long orderId
    ) {

        return paymentService.refundPayment(orderId);
    }
}
