package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.address.AddressRequest;
import com.electricianapp.backend.dto.address.AddressResponse;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;
    private final CurrentUser currentUser;

    @GetMapping
    public List<AddressResponse> myAddresses() {
        return addressService.listMyAddresses(currentUser.userId());
    }

    @PostMapping
    public AddressResponse addAddress(@Valid @RequestBody AddressRequest request) {
        return addressService.addAddress(currentUser.userId(), request);
    }
}
