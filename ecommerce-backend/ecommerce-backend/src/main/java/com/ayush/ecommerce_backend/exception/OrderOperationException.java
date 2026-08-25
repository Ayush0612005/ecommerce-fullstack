package com.ayush.ecommerce_backend.exception;

public class OrderOperationException extends RuntimeException {

    public OrderOperationException(String message) {
        super(message);
    }
}