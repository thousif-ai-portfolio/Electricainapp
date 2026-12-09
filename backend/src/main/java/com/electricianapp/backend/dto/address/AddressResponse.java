package com.electricianapp.backend.dto.address;

import com.electricianapp.backend.entity.Address;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class AddressResponse {
    private Long id;
    private String title;
    private String addressLine1;
    private String addressLine2;
    private String landmark;
    private String city;
    private String state;
    private String pincode;
    private Boolean isDefault;

    public static AddressResponse from(Address a) {
        return AddressResponse.builder()
                .id(a.getId())
                .title(a.getTitle())
                .addressLine1(a.getAddressLine1())
                .addressLine2(a.getAddressLine2())
                .landmark(a.getLandmark())
                .city(a.getCity())
                .state(a.getState())
                .pincode(a.getPincode())
                .isDefault(a.getIsDefault())
                .build();
    }
}
