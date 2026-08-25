package com.ayush.ecommerce_backend.exception;

public class CouponValidationException extends RuntimeException {

    public CouponValidationException(String message) {
        super(message);
    }

}