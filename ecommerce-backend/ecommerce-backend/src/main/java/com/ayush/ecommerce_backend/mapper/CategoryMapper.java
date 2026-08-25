package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.category.CategoryRequest;
import com.ayush.ecommerce_backend.dto.category.CategoryResponse;
import com.ayush.ecommerce_backend.entity.Category;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface CategoryMapper {

    @Mapping(target = "id", ignore = true)
    Category toEntity(CategoryRequest request);

    CategoryResponse toResponse(Category category);

}
