package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.address.AddressRequest;
import com.electricianapp.backend.dto.address.AddressResponse;
import com.electricianapp.backend.entity.Address;
import com.electricianapp.backend.entity.Customer;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.AddressRepository;
import com.electricianapp.backend.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

    private final AddressRepository addressRepository;
    private final CustomerRepository customerRepository;

    public List<AddressResponse> listMyAddresses(Long userId) {
        Customer customer = customerForUser(userId);
        return addressRepository.findByCustomerId(customer.getId()).stream()
                .map(AddressResponse::from)
                .toList();
    }

    public AddressResponse addAddress(Long userId, AddressRequest request) {
        Customer customer = customerForUser(userId);
        Address address = Address.builder()
                .customer(customer)
                .title(request.getTitle())
                .addressLine1(request.getAddressLine1())
                .addressLine2(request.getAddressLine2())
                .landmark(request.getLandmark())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .isDefault(Boolean.TRUE.equals(request.getIsDefault()))
                .build();
        return AddressResponse.from(addressRepository.save(address));
    }

    private Customer customerForUser(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
    }
}
