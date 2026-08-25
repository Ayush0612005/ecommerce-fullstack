package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.review.ReviewRequest;
import com.ayush.ecommerce_backend.dto.review.ReviewResponse;
import com.ayush.ecommerce_backend.service.ReviewService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping("/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse createReview(
            @PathVariable Long productId,
            @Valid @RequestBody ReviewRequest request
    ) {

        return reviewService.createReview(productId, request);
    }

    @PutMapping("/{productId}")
    public ReviewResponse updateReview(
            @PathVariable Long productId,
            @Valid @RequestBody ReviewRequest request
    ) {

        return reviewService.updateReview(productId, request);
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteReview(
            @PathVariable Long productId
    ) {

        reviewService.deleteReview(productId);
    }

    @GetMapping("/{productId}")
    public List<ReviewResponse> getProductReviews(
            @PathVariable Long productId
    ) {

        return reviewService.getProductReviews(productId);
    }

}