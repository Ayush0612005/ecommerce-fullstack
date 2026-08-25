package com.ayush.ecommerce_backend.dto.productimage;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImageRequest {

    @NotBlank
    private String imageUrl;

    @NotNull
    private Boolean primaryImage;

    @NotNull
    private Integer displayOrder;
}
