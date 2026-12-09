package com.electricianapp.backend.dto.electrician;

import com.electricianapp.backend.entity.Electrician;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@AllArgsConstructor
public class ElectricianProfileResponse {
    private Long id;
    private String name;
    private Integer experienceYears;
    private String about;
    private String profileImage;
    private Boolean isApproved;

    private Double averageRating; // filled on the public listing; null elsewhere
    private Long reviewCount;     // filled on the public listing; null elsewhere

    // This electrician's own price for the service being filtered on.
    // Only set when the listing was called with ?serviceId= — lets the customer
    // compare prices before choosing, instead of after booking.
    private BigDecimal priceForService;

    public static ElectricianProfileResponse from(Electrician e) {
        return builderFor(e).build();
    }

    public static ElectricianProfileResponse from(Electrician e, Double averageRating,
                                                  Long reviewCount, BigDecimal priceForService) {
        return builderFor(e)
                .averageRating(averageRating)
                .reviewCount(reviewCount)
                .priceForService(priceForService)
                .build();
    }

    private static ElectricianProfileResponseBuilder builderFor(Electrician e) {
        return ElectricianProfileResponse.builder()
                .id(e.getId())
                .name(e.getUser().getName())
                .experienceYears(e.getExperienceYears())
                .about(e.getAbout())
                .profileImage(e.getProfileImage())
                .isApproved(e.getIsApproved());
    }
}
