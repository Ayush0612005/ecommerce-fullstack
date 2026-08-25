package com.ayush.ecommerce_backend.mapper;

import com.ayush.ecommerce_backend.dto.address.AddressRequest;
import com.ayush.ecommerce_backend.dto.address.AddressResponse;
import com.ayush.ecommerce_backend.entity.Address;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(
        componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.ERROR
)
public interface AddressMapper {

    AddressResponse toAddressResponse(Address address);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    Address toAddress(AddressRequest request);

}
