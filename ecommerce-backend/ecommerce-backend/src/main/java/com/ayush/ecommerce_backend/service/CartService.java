package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.cart.AddToCartRequest;
import com.ayush.ecommerce_backend.dto.cart.CartResponse;
import com.ayush.ecommerce_backend.dto.cart.UpdateCartItemRequest;

public interface CartService {

    CartResponse getCart();

    CartResponse addToCart(AddToCartRequest request);

    CartResponse addToCart(Long productId, Integer quantity);

    CartResponse updateCartItem(
            Long cartItemId,
            UpdateCartItemRequest request
    );

    CartResponse removeCartItem(Long cartItemId);

    CartResponse clearCart();

}
