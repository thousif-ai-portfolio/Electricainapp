package com.electricianapp.backend.dto.electrician;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class AddElectricianServiceRequest {

    @NotNull
    private Long serviceId;

    @NotNull
    @Positive
    private BigDecimal price;
}
