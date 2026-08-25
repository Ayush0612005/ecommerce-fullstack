package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.repository.OrderRepository;
import com.ayush.ecommerce_backend.service.OrderNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderNumberGeneratorImpl implements OrderNumberGenerator {

    private final OrderRepository orderRepository;

    private static final DateTimeFormatter DATE_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd");

    @Override
    public String generate() {

        String orderNumber;

        do {
            String date = LocalDate.now().format(DATE_FORMAT);

            String randomPart = UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 8)
                    .toUpperCase();

            orderNumber = "ORD-" + date + "-" + randomPart;

        } while (orderRepository.existsByOrderNumber(orderNumber));

        return orderNumber;
    }
}