package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.payment.PaymentResponse;
import com.ayush.ecommerce_backend.entity.Payment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface PaymentMapper {

    @Mapping(target = "orderId", source = "order.id")
    @Mapping(target = "orderNumber", source = "order.orderNumber")
    PaymentResponse toPaymentResponse(Payment payment);

}