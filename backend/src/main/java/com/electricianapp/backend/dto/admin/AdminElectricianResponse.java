package com.electricianapp.backend.dto.admin;

import com.electricianapp.backend.entity.Electrician;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class AdminElectricianResponse {
    private Long id;          // electrician id
    private Long userId;
    private String name;
    private String email;
    private String phone;
    private Integer experienceYears;
    private String about;
    private Boolean isApproved;
    private Boolean isActive;  // from the underlying user account

    public static AdminElectricianResponse from(Electrician e) {
        return AdminElectricianResponse.builder()
                .id(e.getId())
                .userId(e.getUser().getId())
                .name(e.getUser().getName())
                .email(e.getUser().getEmail())
                .phone(e.getUser().getPhone())
                .experienceYears(e.getExperienceYears())
                .about(e.getAbout())
                .isApproved(e.getIsApproved())
                .isActive(e.getUser().getIsActive())
                .build();
    }
}
