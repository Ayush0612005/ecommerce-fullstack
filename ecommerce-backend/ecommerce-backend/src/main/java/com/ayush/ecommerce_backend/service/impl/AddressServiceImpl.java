package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.address.AddressRequest;
import com.ayush.ecommerce_backend.dto.address.AddressResponse;
import com.ayush.ecommerce_backend.entity.Address;
import com.ayush.ecommerce_backend.entity.User;
import com.ayush.ecommerce_backend.exception.AddressNotFoundException;
import com.ayush.ecommerce_backend.mapper.AddressMapper;
import com.ayush.ecommerce_backend.repository.AddressRepository;
import com.ayush.ecommerce_backend.service.AddressService;
import com.ayush.ecommerce_backend.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final CurrentUserService currentUserService;
    private final AddressMapper addressMapper;

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponse> getMyAddresses() {

        User user = currentUserService.getCurrentUser();

        return addressRepository
                .findAllByUserIdOrderByDefaultAddressDescCreatedAtDesc(user.getId())
                .stream()
                .map(addressMapper::toAddressResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AddressResponse getAddressById(Long addressId) {

        User user = currentUserService.getCurrentUser();

        Address address = getUserAddress(addressId, user.getId());

        return addressMapper.toAddressResponse(address);
    }

    @Override
    public AddressResponse addAddress(AddressRequest request) {

        User user = currentUserService.getCurrentUser();

        Address address = addressMapper.toAddress(request);
        address.setUser(user);

        boolean hasAddresses = addressRepository.existsByUserId(user.getId());

        if (!hasAddresses) {
            address.setDefaultAddress(true);
        } else if (Boolean.TRUE.equals(request.getDefaultAddress())) {
            clearDefaultAddress(user.getId());
            address.setDefaultAddress(true);
        }

        return addressMapper.toAddressResponse(addressRepository.save(address));
    }

    @Override
    public AddressResponse updateAddress(Long addressId,
                                         AddressRequest request) {

        User user = currentUserService.getCurrentUser();

        Address address = getUserAddress(addressId, user.getId());

        address.setFullName(request.getFullName());
        address.setPhoneNumber(request.getPhoneNumber());
        address.setAddressLine1(request.getAddressLine1());
        address.setAddressLine2(request.getAddressLine2());
        address.setLandmark(request.getLandmark());
        address.setCity(request.getCity());
        address.setState(request.getState());
        address.setPostalCode(request.getPostalCode());
        address.setCountry(request.getCountry());
        address.setCountryCode(request.getCountryCode());
        address.setAddressType(request.getAddressType());

        if (Boolean.TRUE.equals(request.getDefaultAddress())
                && !Boolean.TRUE.equals(address.getDefaultAddress())) {

            clearDefaultAddress(user.getId());
            address.setDefaultAddress(true);
        }

        return addressMapper.toAddressResponse(addressRepository.save(address));
    }

    @Override
    public void deleteAddress(Long addressId) {

        User user = currentUserService.getCurrentUser();

        Address address = getUserAddress(addressId, user.getId());

        boolean wasDefault = Boolean.TRUE.equals(address.getDefaultAddress());

        addressRepository.delete(address);

        if (wasDefault) {

            List<Address> remaining =
                    addressRepository.findAllByUserIdOrderByDefaultAddressDescCreatedAtDesc(user.getId());

            if (!remaining.isEmpty()) {

                Address first = remaining.getFirst();
                first.setDefaultAddress(true);
                addressRepository.save(first);
            }
        }
    }

    @Override
    public AddressResponse setDefaultAddress(Long addressId) {

        User user = currentUserService.getCurrentUser();

        Address address = getUserAddress(addressId, user.getId());

        clearDefaultAddress(user.getId());

        address.setDefaultAddress(true);

        return addressMapper.toAddressResponse(addressRepository.save(address));
    }

    private Address getUserAddress(Long addressId, Long userId) {

        return addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() ->
                        new AddressNotFoundException("Address not found"));
    }

    private void clearDefaultAddress(Long userId) {

        addressRepository.findByUserIdAndDefaultAddressTrue(userId)
                .ifPresent(address -> {
                    address.setDefaultAddress(false);
                    addressRepository.save(address);
                });
    }
}
