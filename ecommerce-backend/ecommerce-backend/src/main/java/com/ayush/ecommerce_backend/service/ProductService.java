package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.product.ProductFilterRequest;
import com.ayush.ecommerce_backend.dto.product.ProductRequest;
import com.ayush.ecommerce_backend.dto.product.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ProductService {

    ProductResponse createProduct(ProductRequest request);

    Page<ProductResponse> getAllProducts(
            ProductFilterRequest filter,
            Pageable pageable
    );

    ProductResponse getProductById(Long id);

    ProductResponse updateProduct(Long id, ProductRequest request);

    void deleteProduct(Long id);
}
