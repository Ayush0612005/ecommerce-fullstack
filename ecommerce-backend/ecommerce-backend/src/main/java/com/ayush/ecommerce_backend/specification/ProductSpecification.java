package com.ayush.ecommerce_backend.specification;

import com.ayush.ecommerce_backend.dto.product.ProductFilterRequest;
import com.ayush.ecommerce_backend.entity.Product;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public class ProductSpecification {

    private ProductSpecification() {
    }

    public static Specification<Product> filterProducts(
            ProductFilterRequest filter) {

        return (root, query, criteriaBuilder) -> {

            List<Predicate> predicates = new ArrayList<>();

            // =====================================================
            // KEYWORD SEARCH
            // Searches name, description, brand and SKU
            // =====================================================

            if (filter.getKeyword() != null
                    && !filter.getKeyword().isBlank()) {

                String keyword =
                        "%" + filter.getKeyword().trim().toLowerCase() + "%";

                predicates.add(
                        criteriaBuilder.or(

                                criteriaBuilder.like(
                                        criteriaBuilder.lower(
                                                root.get("name")
                                        ),
                                        keyword
                                ),

                                criteriaBuilder.like(
                                        criteriaBuilder.lower(
                                                root.get("description")
                                        ),
                                        keyword
                                ),

                                criteriaBuilder.like(
                                        criteriaBuilder.lower(
                                                root.get("brand")
                                        ),
                                        keyword
                                ),

                                criteriaBuilder.like(
                                        criteriaBuilder.lower(
                                                root.get("sku")
                                        ),
                                        keyword
                                )
                        )
                );
            }

            // =====================================================
            // BRAND
            // =====================================================

            if (filter.getBrand() != null
                    && !filter.getBrand().isBlank()) {

                predicates.add(
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(
                                        root.get("brand")
                                ),
                                filter.getBrand()
                                        .trim()
                                        .toLowerCase()
                        )
                );
            }

            // =====================================================
            // CATEGORY
            // =====================================================

            if (filter.getCategoryId() != null) {

                predicates.add(
                        criteriaBuilder.equal(
                                root.get("category").get("id"),
                                filter.getCategoryId()
                        )
                );
            }

            // =====================================================
            // STATUS
            // =====================================================

            if (filter.getStatus() != null) {

                predicates.add(
                        criteriaBuilder.equal(
                                root.get("status"),
                                filter.getStatus()
                        )
                );
            }

            // =====================================================
            // MIN PRICE
            // =====================================================

            if (filter.getMinPrice() != null) {

                predicates.add(
                        criteriaBuilder.greaterThanOrEqualTo(
                                root.get("price"),
                                filter.getMinPrice()
                        )
                );
            }

            // =====================================================
            // MAX PRICE
            // =====================================================

            if (filter.getMaxPrice() != null) {

                predicates.add(
                        criteriaBuilder.lessThanOrEqualTo(
                                root.get("price"),
                                filter.getMaxPrice()
                        )
                );
            }

            return criteriaBuilder.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }
}
