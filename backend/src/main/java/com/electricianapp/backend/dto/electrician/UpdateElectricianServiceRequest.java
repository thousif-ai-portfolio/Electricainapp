package com.electricianapp.backend.dto.electrician;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateElectricianServiceRequest {

    @NotNull
    @Positive
    private BigDecimal price;
}
