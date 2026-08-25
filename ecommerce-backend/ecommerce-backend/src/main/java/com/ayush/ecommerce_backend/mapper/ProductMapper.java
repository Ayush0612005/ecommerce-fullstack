package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.product.ProductRequest;
import com.ayush.ecommerce_backend.dto.product.ProductResponse;
import com.ayush.ecommerce_backend.entity.Product;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        uses = ProductImageMapper.class,
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface ProductMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "images", ignore = true)

    // Ignore new relationships/statistics
    @Mapping(target = "averageRating", ignore = true)
    @Mapping(target = "reviewCount", ignore = true)
    @Mapping(target = "wishlistItems", ignore = true)
    @Mapping(target = "reviews", ignore = true)

    Product toEntity(ProductRequest request);

    @Mapping(target = "categoryName", source = "category.name")
    ProductResponse toResponse(Product product);
}
