package com.ayush.ecommerce_backend.repository;

import com.ayush.ecommerce_backend.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductImageRepository
        extends JpaRepository<ProductImage, Long> {
}
