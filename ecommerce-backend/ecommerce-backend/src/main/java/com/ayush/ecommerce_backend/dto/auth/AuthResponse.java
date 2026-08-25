package com.ayush.ecommerce_backend.dto.auth;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    private Long userId;

    private String name;

    private String email;

    private String role;

    private String token;

    private String message;
}
