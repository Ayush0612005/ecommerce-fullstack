package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.coupon.CouponRequest;
import com.ayush.ecommerce_backend.dto.coupon.CouponResponse;
import com.ayush.ecommerce_backend.entity.Coupon;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface CouponMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "usedCount", ignore = true)
    @Mapping(target = "couponUsages", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    Coupon toEntity(CouponRequest request);

    CouponResponse toResponse(Coupon coupon);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "usedCount", ignore = true)
    @Mapping(target = "couponUsages", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "deleted", ignore = true)
    void updateEntity(
            CouponRequest request,
            @MappingTarget Coupon coupon
    );
}