package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.auth.AuthResponse;
import com.ayush.ecommerce_backend.dto.auth.LoginRequest;
import com.ayush.ecommerce_backend.dto.auth.RegisterRequest;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

}

