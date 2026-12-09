package com.electricianapp.backend.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ServiceRequest {
    @NotNull
    private Long categoryId;

    @NotBlank
    private String serviceName;

    private String description;

    @NotNull
    @Positive
    private BigDecimal basePrice;

    private Integer durationMinutes;

    private Boolean isActive; // null on create -> defaults to true
}
