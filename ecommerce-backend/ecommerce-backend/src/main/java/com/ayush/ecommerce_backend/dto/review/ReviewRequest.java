package com.ayush.ecommerce_backend.dto.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewRequest {

    @Min(value = 1, message = "Rating must be at least 1.")
    @Max(value = 5, message = "Rating cannot exceed 5.")
    private Integer rating;

    @NotBlank(message = "Title is required.")
    @Size(max = 150, message = "Title cannot exceed 150 characters.")
    private String title;

    @NotBlank(message = "Comment is required.")
    @Size(max = 2000, message = "Comment cannot exceed 2000 characters.")
    private String comment;

}
