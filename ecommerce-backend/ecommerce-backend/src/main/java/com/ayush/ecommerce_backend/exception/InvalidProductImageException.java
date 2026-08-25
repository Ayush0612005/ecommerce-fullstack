package com.ayush.ecommerce_backend.exception;

public class InvalidProductImageException extends RuntimeException {

    public InvalidProductImageException(String message) {
        super(message);
    }
}
