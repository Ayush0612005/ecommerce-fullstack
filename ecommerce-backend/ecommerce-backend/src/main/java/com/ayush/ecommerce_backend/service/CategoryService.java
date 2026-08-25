package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.category.CategoryRequest;
import com.ayush.ecommerce_backend.dto.category.CategoryResponse;

import java.util.List;

public interface CategoryService {

    CategoryResponse createCategory(CategoryRequest request);

    List<CategoryResponse> getAllCategories();

    CategoryResponse getCategoryById(Long id);

    CategoryResponse updateCategory(Long id, CategoryRequest request);

    void deleteCategory(Long id);
}
