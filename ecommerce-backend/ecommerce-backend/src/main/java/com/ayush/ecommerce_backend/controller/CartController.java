package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.cart.AddToCartRequest;
import com.ayush.ecommerce_backend.dto.cart.CartResponse;
import com.ayush.ecommerce_backend.dto.cart.UpdateCartItemRequest;
import com.ayush.ecommerce_backend.service.CartService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@SecurityRequirement(name = "bearerAuth")
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResponse getCart() {

        return cartService.getCart();
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public CartResponse addToCart(
            @Valid @RequestBody AddToCartRequest request) {

        return cartService.addToCart(request);
    }

    @PutMapping("/items/{cartItemId}")
    public CartResponse updateCartItem(
            @PathVariable Long cartItemId,
            @Valid @RequestBody UpdateCartItemRequest request) {

        return cartService.updateCartItem(cartItemId, request);
    }

    @DeleteMapping("/items/{cartItemId}")
    public CartResponse removeCartItem(
            @PathVariable Long cartItemId) {

        return cartService.removeCartItem(cartItemId);
    }

    @DeleteMapping("/clear")
    public CartResponse clearCart() {

        return cartService.clearCart();
    }
}
