package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.order.OrderResponse;
import com.ayush.ecommerce_backend.dto.order.PlaceOrderRequest;
import com.ayush.ecommerce_backend.dto.order.UpdateOrderStatusRequest;
import com.ayush.ecommerce_backend.enums.OrderStatus;
import com.ayush.ecommerce_backend.service.OrderService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class OrderController {

    private final OrderService orderService;

    // =====================================================
    // Customer APIs
    // =====================================================

    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse checkout(
            @Valid @RequestBody PlaceOrderRequest request) {

        return orderService.checkout(request);
    }

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<OrderResponse> getMyOrders() {

        return orderService.getMyOrders();
    }

    @GetMapping("/{orderId}")
    @ResponseStatus(HttpStatus.OK)
    public OrderResponse getOrderById(
            @PathVariable Long orderId) {

        return orderService.getOrderById(orderId);
    }

    @PatchMapping("/{orderId}/cancel")
    @ResponseStatus(HttpStatus.OK)
    public OrderResponse cancelOrder(
            @PathVariable Long orderId) {

        return orderService.cancelOrder(orderId);
    }

    @PatchMapping("/{orderId}/address/{addressId}")
    @ResponseStatus(HttpStatus.OK)
    public OrderResponse changeShippingAddress(
            @PathVariable Long orderId,
            @PathVariable Long addressId) {

        return orderService.changeShippingAddress(
                orderId,
                addressId
        );
    }

    // =====================================================
    // Admin APIs
    // =====================================================

    @PatchMapping("/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.OK)
    public OrderResponse updateOrderStatus(
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return orderService.updateOrderStatus(
                orderId,
                request.getOrderStatus()
        );
    }
}
