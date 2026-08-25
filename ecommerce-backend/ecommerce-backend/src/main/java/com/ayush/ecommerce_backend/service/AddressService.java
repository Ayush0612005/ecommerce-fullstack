package com.ayush.ecommerce_backend.service;

import com.ayush.ecommerce_backend.dto.address.AddressRequest;
import com.ayush.ecommerce_backend.dto.address.AddressResponse;

import java.util.List;

public interface AddressService {

    List<AddressResponse> getMyAddresses();

    AddressResponse getAddressById(Long addressId);

    AddressResponse addAddress(AddressRequest request);

    AddressResponse updateAddress(Long addressId, AddressRequest request);

    void deleteAddress(Long addressId);

    AddressResponse setDefaultAddress(Long addressId);
}
