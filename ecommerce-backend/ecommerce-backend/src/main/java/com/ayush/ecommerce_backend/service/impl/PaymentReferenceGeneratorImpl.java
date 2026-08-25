package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.repository.PaymentRepository;
import com.ayush.ecommerce_backend.service.PaymentReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class PaymentReferenceGeneratorImpl
        implements PaymentReferenceGenerator {

    private static final SecureRandom RANDOM = new SecureRandom();

    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyyMMdd");

    private final PaymentRepository paymentRepository;

    @Override
    public String generate() {

        String reference;

        do {

            String randomPart =
                    Integer.toHexString(RANDOM.nextInt())
                            .toUpperCase()
                            .replace("-", "");

            reference = "PAY-"
                    + LocalDate.now().format(FORMATTER)
                    + "-"
                    + randomPart.substring(0, 8);

        } while (paymentRepository.existsByTransactionReference(reference));

        return reference;
    }

}
