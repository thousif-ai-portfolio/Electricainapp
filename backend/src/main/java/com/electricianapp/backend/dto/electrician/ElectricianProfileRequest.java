package com.electricianapp.backend.dto.electrician;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ElectricianProfileRequest {
    private Integer experienceYears;
    private String about;
    private String profileImage;
}
