package com.ayush.ecommerce_backend.dto.address;

import com.ayush.ecommerce_backend.enums.AddressType;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddressResponse {

    private Long id;

    private String fullName;

    private String phoneNumber;

    private String addressLine1;

    private String addressLine2;

    private String landmark;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private String countryCode;

    private AddressType addressType;

    private Boolean defaultAddress;
}