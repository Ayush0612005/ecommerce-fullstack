package com.ayush.ecommerce_backend.controller;

import com.ayush.ecommerce_backend.dto.address.AddressRequest;
import com.ayush.ecommerce_backend.dto.address.AddressResponse;
import com.ayush.ecommerce_backend.service.AddressService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@SecurityRequirement(name = "bearerAuth")
public class AddressController {

    private final AddressService addressService;

    @GetMapping
    public List<AddressResponse> getMyAddresses() {
        return addressService.getMyAddresses();
    }

    @GetMapping("/{addressId}")
    public AddressResponse getAddressById(@PathVariable Long addressId) {
        return addressService.getAddressById(addressId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse addAddress(
            @Valid @RequestBody AddressRequest request) {

        return addressService.addAddress(request);
    }

    @PutMapping("/{addressId}")
    public AddressResponse updateAddress(
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request) {

        return addressService.updateAddress(addressId, request);
    }

    @PatchMapping("/{addressId}/default")
    public AddressResponse setDefaultAddress(
            @PathVariable Long addressId) {

        return addressService.setDefaultAddress(addressId);
    }

    @DeleteMapping("/{addressId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(
            @PathVariable Long addressId) {

        addressService.deleteAddress(addressId);
    }
}
