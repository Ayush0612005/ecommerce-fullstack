package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.exception.InvalidCredentialsException;
import com.ayush.ecommerce_backend.repository.UserRepository;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CurrentUserServiceImpl implements CurrentUserService {

    private final UserRepository userRepository;

    @Override
    public User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {

            throw new InvalidCredentialsException("User is not authenticated");
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException("Authenticated user not found"));
    }
}
