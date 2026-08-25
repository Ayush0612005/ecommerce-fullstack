package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.review.ReviewRequest;
import com.ayush.ecommerce_backend.dto.review.ReviewResponse;
import com.ayush.ecommerce_backend.entity.Product;
import com.ayush.ecommerce_backend.entity.Review;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.exception.ProductNotFoundException;
import com.ayush.ecommerce_backend.exception.ReviewAlreadyExistsException;
import com.ayush.ecommerce_backend.exception.ReviewNotFoundException;
import com.ayush.ecommerce_backend.exception.ReviewOperationException;
import com.ayush.ecommerce_backend.mapper.ReviewMapper;
import com.ayush.ecommerce_backend.repository.OrderRepository;
import com.ayush.ecommerce_backend.repository.ProductRepository;
import com.ayush.ecommerce_backend.repository.ReviewRepository;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import com.ayush.ecommerce_backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final CurrentUserService currentUserService;
    private final ReviewMapper reviewMapper;

    // ==========================================================
    // Create Review
    // ==========================================================

    @Override
    public ReviewResponse createReview(Long productId,
                                       ReviewRequest request) {

        User currentUser = currentUserService.getCurrentUser();

        Product product = getProduct(productId);

        if (reviewRepository.existsByUserIdAndProductId(
                currentUser.getId(),
                productId)) {

            throw new ReviewAlreadyExistsException(
                    "You have already reviewed this product."
            );
        }

        boolean verifiedPurchase = orderRepository
                .hasPurchasedProduct(
                        currentUser.getId(),
                        productId
                );

        if (!verifiedPurchase) {

            throw new ReviewOperationException(
                    "Only customers who purchased this product can review it."
            );
        }

        Review review = Review.builder()
                .user(currentUser)
                .product(product)
                .rating(request.getRating())
                .title(request.getTitle().trim())
                .comment(request.getComment().trim())
                .verifiedPurchase(true)
                .build();

        Review savedReview = reviewRepository.save(review);

        recalculateProductRating(product);

        return reviewMapper.toResponse(savedReview);
    }

    // ==========================================================
    // Get Product Reviews
    // ==========================================================

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getProductReviews(Long productId) {

        getProduct(productId);

        return reviewRepository
                .findAllByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(reviewMapper::toResponse)
                .toList();
    }
    // ==========================================================
    // Update Review
    // ==========================================================

    @Override
    public ReviewResponse updateReview(Long productId,
                                       ReviewRequest request) {

        User currentUser = currentUserService.getCurrentUser();

        Review review = getReview(
                currentUser.getId(),
                productId
        );

        review.setRating(request.getRating());
        review.setTitle(request.getTitle().trim());
        review.setComment(request.getComment().trim());

        Review updatedReview = reviewRepository.save(review);

        recalculateProductRating(review.getProduct());

        return reviewMapper.toResponse(updatedReview);
    }

    // ==========================================================
    // Delete Review
    // ==========================================================

    @Override
    public void deleteReview(Long productId) {

        User currentUser = currentUserService.getCurrentUser();

        Review review = getReview(
                currentUser.getId(),
                productId
        );

        Product product = review.getProduct();

        reviewRepository.delete(review);

        recalculateProductRating(product);
    }

    // ==========================================================
    // Helper Methods
    // ==========================================================

    private Review getReview(Long userId,
                             Long productId) {

        return reviewRepository
                .findByUserIdAndProductId(userId, productId)
                .orElseThrow(() ->
                        new ReviewNotFoundException(
                                "Review not found."
                        ));
    }

    private Product getProduct(Long productId) {

        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new ProductNotFoundException(
                                "Product not found with id: "
                                        + productId
                        ));
    }
    // ==========================================================
    // Rating Calculation
    // ==========================================================

    private void recalculateProductRating(Product product) {

        Double averageRating =
                reviewRepository.calculateAverageRating(product.getId());

        long reviewCount =
                reviewRepository.countByProductId(product.getId());

        product.setAverageRating(averageRating);
        product.setReviewCount((int) reviewCount);

        productRepository.save(product);
    }

}
