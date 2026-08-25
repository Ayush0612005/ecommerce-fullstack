package com.ayush.ecommerce_backend.dto.productimage;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImageResponse {

    private Long id;

    private String imageUrl;

    private Boolean primaryImage;

    private Integer displayOrder;
}
