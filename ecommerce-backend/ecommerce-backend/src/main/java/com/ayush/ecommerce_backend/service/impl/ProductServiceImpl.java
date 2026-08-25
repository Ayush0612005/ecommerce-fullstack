package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.product.ProductFilterRequest;
import com.ayush.ecommerce_backend.dto.product.ProductRequest;
import com.ayush.ecommerce_backend.dto.product.ProductResponse;
import com.ayush.ecommerce_backend.dto.productimage.ProductImageRequest;
import com.ayush.ecommerce_backend.entity.Category;
import com.ayush.ecommerce_backend.entity.Product;
import com.ayush.ecommerce_backend.entity.ProductImage;
import com.ayush.ecommerce_backend.enums.ProductStatus;
import com.ayush.ecommerce_backend.exception.CategoryNotFoundException;
import com.ayush.ecommerce_backend.exception.InvalidProductImageException;
import com.ayush.ecommerce_backend.exception.ProductAlreadyExistsException;
import com.ayush.ecommerce_backend.exception.ProductNotFoundException;
import com.ayush.ecommerce_backend.mapper.ProductImageMapper;
import com.ayush.ecommerce_backend.mapper.ProductMapper;
import com.ayush.ecommerce_backend.repository.CategoryRepository;
import com.ayush.ecommerce_backend.repository.ProductRepository;
import com.ayush.ecommerce_backend.service.ProductService;
import com.ayush.ecommerce_backend.specification.ProductSpecification;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private static final Logger logger =
            LoggerFactory.getLogger(ProductServiceImpl.class);

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;
    private final ProductImageMapper productImageMapper;

    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {

        String sku = request.getSku().trim();

        if (productRepository.existsBySku(sku)) {
            logger.warn("Duplicate SKU attempted: {}", sku);
            throw new ProductAlreadyExistsException("SKU already exists.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() ->
                        new CategoryNotFoundException(
                                "Category not found with id: " + request.getCategoryId()));

        validateImages(request);

        Product product = productMapper.toEntity(request);

        product.setName(request.getName().trim());
        product.setBrand(request.getBrand().trim());
        product.setSku(sku);
        product.setCategory(category);

        product.setStatus(
                request.getStockQuantity() > 0
                        ? ProductStatus.ACTIVE
                        : ProductStatus.OUT_OF_STOCK
        );

        for (ProductImageRequest imageRequest : request.getImages()) {

            ProductImage image = productImageMapper.toEntity(imageRequest);

            image.setProduct(product);

            product.getImages().add(image);
        }

        Product savedProduct = productRepository.save(product);

        logger.info("Product '{}' created successfully.", savedProduct.getName());

        return productMapper.toResponse(savedProduct);
    }

    @Override
    public Page<ProductResponse> getAllProducts(
            ProductFilterRequest filter,
            Pageable pageable) {

        return productRepository.findAll(
                        ProductSpecification.filterProducts(filter),
                        pageable
                )
                .map(productMapper::toResponse);
    }

    @Override
    public ProductResponse getProductById(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product not found with id: " + id));

        return productMapper.toResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product not found with id: " + id));

        String sku = request.getSku().trim();

        if (!product.getSku().equalsIgnoreCase(sku)
                && productRepository.existsBySku(sku)) {

            throw new ProductAlreadyExistsException("SKU already exists.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() ->
                        new CategoryNotFoundException(
                                "Category not found with id: "
                                        + request.getCategoryId()));

        validateImages(request);

        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setBrand(request.getBrand().trim());
        product.setSku(sku);
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setCategory(category);

        product.setStatus(
                request.getStockQuantity() > 0
                        ? ProductStatus.ACTIVE
                        : ProductStatus.OUT_OF_STOCK
        );

        product.getImages().clear();

        for (ProductImageRequest imageRequest : request.getImages()) {

            ProductImage image = productImageMapper.toEntity(imageRequest);

            image.setProduct(product);

            product.getImages().add(image);
        }

        Product updatedProduct = productRepository.save(product);

        logger.info("Product '{}' updated successfully.",
                updatedProduct.getName());

        return productMapper.toResponse(updatedProduct);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product not found with id: " + id));

        productRepository.delete(product);

        logger.info("Product deleted successfully. ID: {}", id);
    }

    private void validateImages(ProductRequest request) {

        if (request.getImages() == null || request.getImages().isEmpty()) {
            throw new InvalidProductImageException(
                    "A product must contain at least one image."
            );
        }

        long primaryCount = request.getImages()
                .stream()
                .filter(ProductImageRequest::getPrimaryImage)
                .count();

        if (primaryCount != 1) {
            throw new InvalidProductImageException(
                    "Exactly one image must be marked as primary."
            );
        }

        Set<Integer> displayOrders = new HashSet<>();

        Set<String> imageUrls = new HashSet<>();

        for (ProductImageRequest image : request.getImages()) {

            if (!displayOrders.add(image.getDisplayOrder())) {
                throw new InvalidProductImageException(
                        "Duplicate display order found."
                );
            }

            if (!imageUrls.add(image.getImageUrl().trim().toLowerCase())) {
                throw new InvalidProductImageException(
                        "Duplicate image URLs are not allowed."
                );
            }
        }
    }
}