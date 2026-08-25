package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.Cart;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    @EntityGraph(attributePaths = {
            "cartItems",
            "cartItems.product",
            "cartItems.product.images"
    })
    Optional<Cart> findByUserId(Long userId);
}