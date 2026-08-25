package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.Order;
import com.ayush.ecommerce_backend.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {
            "items",
            "items.product",
            "items.product.images"
    })
    Optional<Order> findByIdAndUserId(Long orderId, Long userId);

    @EntityGraph(attributePaths = {
            "items",
            "items.product",
            "items.product.images"
    })
    Optional<Order> findOrderById(Long orderId);

    List<Order> findAllByUserIdOrderByCreatedAtDesc(Long userId);

    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    boolean existsByOrderNumber(String orderNumber);

    boolean existsByUserIdAndOrderStatus(Long userId, OrderStatus orderStatus);

    @Query("""
SELECT COUNT(oi) > 0
FROM OrderItem oi
WHERE oi.order.user.id = :userId
AND oi.product.id = :productId
AND oi.order.orderStatus = com.ayush.ecommerce_backend.enums.OrderStatus.DELIVERED
""")
    boolean hasPurchasedProduct(Long userId, Long productId);
}
