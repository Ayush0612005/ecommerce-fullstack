package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.review.ReviewResponse;
import com.ayush.ecommerce_backend.entity.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface ReviewMapper {

    @Mapping(target = "productId", source = "product.id")
    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "userName", source = "user.name")
    @Mapping(target = "productName", source = "product.name")
    ReviewResponse toResponse(Review review);


}