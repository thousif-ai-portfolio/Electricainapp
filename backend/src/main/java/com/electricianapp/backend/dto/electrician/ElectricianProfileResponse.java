package com.electricianapp.backend.dto.electrician;

import com.electricianapp.backend.entity.Electrician;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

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

    public static ElectricianProfileResponse from(Electrician e) {
        return ElectricianProfileResponse.builder()
                .id(e.getId())
                .name(e.getUser().getName())
                .experienceYears(e.getExperienceYears())
                .about(e.getAbout())
                .profileImage(e.getProfileImage())
                .isApproved(e.getIsApproved())
                .build();
    }
}
