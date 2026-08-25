package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.productimage.ProductImageRequest;
import com.ayush.ecommerce_backend.dto.productimage.ProductImageResponse;
import com.ayush.ecommerce_backend.entity.ProductImage;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ProductImageMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "product", ignore = true)
    ProductImage toEntity(ProductImageRequest request);

    ProductImageResponse toResponse(ProductImage productImage);
}