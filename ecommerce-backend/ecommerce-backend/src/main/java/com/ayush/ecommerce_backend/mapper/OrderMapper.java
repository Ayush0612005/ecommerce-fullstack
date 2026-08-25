package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.order.OrderItemResponse;
import com.ayush.ecommerce_backend.dto.order.OrderResponse;
import com.ayush.ecommerce_backend.entity.Order;
import com.ayush.ecommerce_backend.entity.OrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface OrderMapper {

    @Mapping(target = "productId", source = "product.id")
    OrderItemResponse toOrderItemResponse(OrderItem orderItem);

    @Mapping(target = "items", source = "items")
    OrderResponse toOrderResponse(Order order);

}
