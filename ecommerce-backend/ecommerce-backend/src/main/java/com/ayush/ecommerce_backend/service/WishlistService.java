package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.wishlist.WishlistResponse;

import java.util.List;

public interface WishlistService {

    WishlistResponse addToWishlist(Long productId);

    void removeFromWishlist(Long productId);

    List<WishlistResponse> getMyWishlist();

    void moveToCart(Long productId);

}