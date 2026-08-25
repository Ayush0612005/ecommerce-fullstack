package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.cart.AddToCartRequest;
import com.ayush.ecommerce_backend.dto.cart.CartResponse;
import com.ayush.ecommerce_backend.dto.cart.UpdateCartItemRequest;
import com.ayush.ecommerce_backend.entity.Cart;
import com.ayush.ecommerce_backend.entity.CartItem;
import com.ayush.ecommerce_backend.entity.Product;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.enums.ProductStatus;
import com.ayush.ecommerce_backend.exception.CartItemNotFoundException;
import com.ayush.ecommerce_backend.exception.CartNotFoundException;
import com.ayush.ecommerce_backend.exception.InsufficientStockException;
import com.ayush.ecommerce_backend.exception.ProductNotFoundException;
import com.ayush.ecommerce_backend.mapper.CartMapper;
import com.ayush.ecommerce_backend.repository.CartItemRepository;
import com.ayush.ecommerce_backend.repository.CartRepository;
import com.ayush.ecommerce_backend.repository.ProductRepository;
import com.ayush.ecommerce_backend.service.CartService;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUserService;
    private final CartMapper cartMapper;

    @Override
    @Transactional(readOnly = true)
    public CartResponse getCart() {

        Cart cart = getCurrentUserCart();

        return cartMapper.toCartResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse addToCart(AddToCartRequest request) {

        Cart cart = getCurrentUserCart();

        Product product = getProduct(request.getProductId());

        validateStock(product, request.getQuantity());

        CartItem existingItem = cart.getCartItems()
                .stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        if (existingItem != null) {

            int updatedQuantity = existingItem.getQuantity() + request.getQuantity();

            validateStock(product, updatedQuantity);

            existingItem.setQuantity(updatedQuantity);

            recalculateSubtotal(existingItem);

        } else {

            CartItem cartItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .priceAtAddition(product.getPrice())
                    .build();

            recalculateSubtotal(cartItem);

            cart.getCartItems().add(cartItem);
        }

        recalculateCartTotal(cart);

        return saveAndReturn(cart);
    }
    @Override
    @Transactional
    public CartResponse addToCart(Long productId, Integer quantity) {

        AddToCartRequest request = AddToCartRequest.builder()
                .productId(productId)
                .quantity(quantity)
                .build();

        return addToCart(request);
    }

    @Override
    @Transactional
    public CartResponse updateCartItem(Long cartItemId,
                                       UpdateCartItemRequest request) {

        Cart cart = getCurrentUserCart();

        CartItem cartItem = cartItemRepository
                .findByIdAndCartId(cartItemId, cart.getId())
                .orElseThrow(() ->
                        new CartItemNotFoundException("Cart item not found"));

        validateStock(cartItem.getProduct(), request.getQuantity());

        cartItem.setQuantity(request.getQuantity());

        recalculateSubtotal(cartItem);

        recalculateCartTotal(cart);

        return saveAndReturn(cart);
    }

    @Override
    @Transactional
    public CartResponse removeCartItem(Long cartItemId) {

        Cart cart = getCurrentUserCart();

        CartItem cartItem = cartItemRepository
                .findByIdAndCartId(cartItemId, cart.getId())
                .orElseThrow(() ->
                        new CartItemNotFoundException("Cart item not found"));

        cart.getCartItems().remove(cartItem);

        recalculateCartTotal(cart);

        return saveAndReturn(cart);
    }

    @Override
    @Transactional
    public CartResponse clearCart() {

        Cart cart = getCurrentUserCart();

        cart.getCartItems().clear();

        cart.setTotalAmount(BigDecimal.ZERO);

        return saveAndReturn(cart);
    }

    private Cart getCurrentUserCart() {

        User currentUser = currentUserService.getCurrentUser();

        return cartRepository.findByUserId(currentUser.getId())
                .orElseThrow(() ->
                        new CartNotFoundException("Cart not found"));
    }

    private Product getProduct(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ProductNotFoundException("Product not found"));

        if (product.getStatus() != ProductStatus.ACTIVE) {
            throw new ProductNotFoundException("Product is currently unavailable");
        }

        return product;
    }

    private void validateStock(Product product, Integer requestedQuantity) {

        if (requestedQuantity > product.getStockQuantity()) {
            throw new InsufficientStockException(
                    "Only " + product.getStockQuantity() + " item(s) available in stock."
            );
        }
    }

    private void recalculateSubtotal(CartItem cartItem) {

        cartItem.setSubtotal(
                cartItem.getPriceAtAddition()
                        .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
        );
    }

    private void recalculateCartTotal(Cart cart) {

        BigDecimal total = cart.getCartItems()
                .stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        cart.setTotalAmount(total);
    }

    private CartResponse saveAndReturn(Cart cart) {

        Cart savedCart = cartRepository.save(cart);

        return cartMapper.toCartResponse(savedCart);
    }
}
