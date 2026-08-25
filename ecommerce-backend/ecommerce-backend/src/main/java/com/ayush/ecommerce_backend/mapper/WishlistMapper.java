package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.wishlist.WishlistResponse;
import com.ayush.ecommerce_backend.entity.ProductImage;
import com.ayush.ecommerce_backend.entity.Wishlist;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface WishlistMapper {

    @Mapping(target = "wishlistId", source = "id")
    @Mapping(target = "productId", source = "product.id")
    @Mapping(target = "productName", source = "product.name")
    @Mapping(target = "productSku", source = "product.sku")
    @Mapping(target = "brand", source = "product.brand")
    @Mapping(target = "price", source = "product.price")
    @Mapping(target = "discountPrice", source = "product.discountPrice")
    @Mapping(target = "status", source = "product.status")
    @Mapping(target = "stockQuantity", source = "product.stockQuantity")
    @Mapping(target = "addedAt", source = "createdAt")
    @Mapping(
            target = "imageUrl",
            source = "product.images",
            qualifiedByName = "primaryImage"
    )
    WishlistResponse toResponse(Wishlist wishlist);

    @Named("primaryImage")
    default String getPrimaryImage(java.util.List<ProductImage> images) {

        if (images == null || images.isEmpty()) {
            return "";
        }

        return images.stream()
                .filter(ProductImage::getPrimaryImage)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse(images.getFirst().getImageUrl());
    }

}