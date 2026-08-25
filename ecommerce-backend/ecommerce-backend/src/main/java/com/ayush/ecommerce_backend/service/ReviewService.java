package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.review.ReviewRequest;
import com.ayush.ecommerce_backend.dto.review.ReviewResponse;

import java.util.List;

public interface ReviewService {

    ReviewResponse createReview(Long productId, ReviewRequest request);

    ReviewResponse updateReview(Long productId, ReviewRequest request);

    void deleteReview(Long productId);

    List<ReviewResponse> getProductReviews(Long productId);

}
