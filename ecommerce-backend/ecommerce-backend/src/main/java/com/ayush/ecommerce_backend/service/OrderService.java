package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.order.OrderResponse;
import com.ayush.ecommerce_backend.dto.order.PlaceOrderRequest;
import com.ayush.ecommerce_backend.enums.OrderStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {

    OrderResponse checkout(PlaceOrderRequest request);

    List<OrderResponse> getMyOrders();

    OrderResponse getOrderById(Long orderId);

    OrderResponse cancelOrder(Long orderId);

    OrderResponse changeShippingAddress(Long orderId, Long addressId);

    OrderResponse updateOrderStatus(
            Long orderId,
            OrderStatus status
    );

    Page<OrderResponse> getAllOrdersForAdmin(Pageable pageable);

    OrderResponse getOrderByIdForAdmin(Long orderId);
}
