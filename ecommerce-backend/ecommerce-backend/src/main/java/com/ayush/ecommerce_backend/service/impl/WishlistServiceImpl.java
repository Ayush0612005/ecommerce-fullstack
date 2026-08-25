package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.wishlist.WishlistResponse;
import com.ayush.ecommerce_backend.entity.Product;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.entity.Wishlist;
import com.ayush.ecommerce_backend.exception.ProductNotFoundException;
import com.ayush.ecommerce_backend.exception.WishlistAlreadyExistsException;
import com.ayush.ecommerce_backend.exception.WishlistNotFoundException;
import com.ayush.ecommerce_backend.mapper.WishlistMapper;
import com.ayush.ecommerce_backend.repository.ProductRepository;
import com.ayush.ecommerce_backend.repository.WishlistRepository;
import com.ayush.ecommerce_backend.service.CartService;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import com.ayush.ecommerce_backend.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class WishlistServiceImpl implements WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUserService;
    private final WishlistMapper wishlistMapper;
    private final CartService cartService;

    @Override
    public WishlistResponse addToWishlist(Long productId) {

        User user = currentUserService.getCurrentUser();

        if (wishlistRepository.existsByUserIdAndProductId(
                user.getId(),
                productId)) {

            throw new WishlistAlreadyExistsException(
                    "Product already exists in wishlist."
            );
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new ProductNotFoundException("Product not found."));

        Wishlist wishlist = Wishlist.builder()
                .user(user)
                .product(product)
                .build();

        Wishlist savedWishlist = wishlistRepository.save(wishlist);

        return wishlistMapper.toResponse(savedWishlist);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WishlistResponse> getMyWishlist() {

        User user = currentUserService.getCurrentUser();

        return wishlistRepository
                .findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(wishlistMapper::toResponse)
                .toList();
    }

    @Override
    public void removeFromWishlist(Long productId) {

        User user = currentUserService.getCurrentUser();

        Wishlist wishlist = wishlistRepository
                .findByUserIdAndProductId(
                        user.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new WishlistNotFoundException(
                                "Product not found in wishlist."
                        ));

        wishlistRepository.delete(wishlist);
    }

    @Override
    public void moveToCart(Long productId) {

        User user = currentUserService.getCurrentUser();

        Wishlist wishlist = wishlistRepository
                .findByUserIdAndProductId(
                        user.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new WishlistNotFoundException(
                                "Product not found in wishlist."
                        ));

        cartService.addToCart(productId, 1);

        wishlistRepository.delete(wishlist);
    }

}