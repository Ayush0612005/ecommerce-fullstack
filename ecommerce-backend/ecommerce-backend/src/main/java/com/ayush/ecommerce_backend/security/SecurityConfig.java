package com.ayush.ecommerce_backend.security;

import com.ayush.ecommerce_backend.security.jwt.JwtAuthenticationEntryPoint;
import com.ayush.ecommerce_backend.security.jwt.JwtAuthenticationFilter;
import com.ayush.ecommerce_backend.service.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final CustomUserDetailsService customUserDetailsService;

    // =====================================================
    // Security Filter Chain
    // =====================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http

                // =================================================
                // CSRF
                // =================================================

                .csrf(csrf -> csrf.disable())

                // =================================================
                // Exception Handling (401 Unauthorized EntryPoint)
                // =================================================

                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(jwtAuthenticationEntryPoint)
                )

                // =================================================
                // Stateless JWT Session
                // =================================================

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // =================================================
                // Authorization Rules
                // =================================================

                .authorizeHttpRequests(auth -> auth

                        // -----------------------------------------
                        // Public Authentication APIs
                        // -----------------------------------------

                        .requestMatchers(
                                "/api/auth/**"
                        ).permitAll()

                        // -----------------------------------------
                        // Public Product APIs
                        // -----------------------------------------

                        .requestMatchers(
                                "/api/products",
                                "/api/products/**"
                        ).permitAll()

                        // -----------------------------------------
                        // Public Category APIs
                        // -----------------------------------------

                        .requestMatchers(
                                "/api/categories",
                                "/api/categories/**"
                        ).permitAll()

                        // -----------------------------------------
                        // Swagger / OpenAPI
                        // -----------------------------------------

                        .requestMatchers(
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html"
                        ).permitAll()

                        // -----------------------------------------
                        // Everything else requires JWT
                        // -----------------------------------------

                        .anyRequest().authenticated()
                )

                // =================================================
                // User Details Service
                // =================================================

                .userDetailsService(customUserDetailsService)

                // =================================================
                // JWT Authentication Filter
                // =================================================

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    // =====================================================
    // Password Encoder
    // =====================================================

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    // =====================================================
    // Authentication Manager
    // =====================================================

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }
}
