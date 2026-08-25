package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.cart.CartItemResponse;
import com.ayush.ecommerce_backend.dto.cart.CartResponse;
import com.ayush.ecommerce_backend.entity.Cart;
import com.ayush.ecommerce_backend.entity.CartItem;
import com.ayush.ecommerce_backend.entity.ProductImage;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CartMapper {

    @Mapping(target = "cartItemId", source = "id")
    @Mapping(target = "productId", source = "product.id")
    @Mapping(target = "productName", source = "product.name")
    @Mapping(target = "price", source = "priceAtAddition")
    @Mapping(target = "primaryImage", expression = "java(getPrimaryImage(cartItem))")
    CartItemResponse toCartItemResponse(CartItem cartItem);

    @Mapping(target = "cartId", source = "id")
    @Mapping(target = "items", source = "cartItems")
    @Mapping(target = "totalItems", expression = "java(getTotalItems(cart))")
    CartResponse toCartResponse(Cart cart);

    default Integer getTotalItems(Cart cart) {

        return cart.getCartItems()
                .stream()
                .mapToInt(CartItem::getQuantity)
                .sum();
    }

    default String getPrimaryImage(CartItem cartItem) {

        if (cartItem.getProduct() == null ||
                cartItem.getProduct().getImages() == null) {
            return null;
        }

        return cartItem.getProduct()
                .getImages()
                .stream()
                .filter(ProductImage::getPrimaryImage)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse(null);
    }
}
