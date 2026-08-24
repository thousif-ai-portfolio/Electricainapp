package com.electricianapp.backend.dto.electrician;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/** Replaces the electrician's full weekly schedule. An empty list = always available. */
@Getter
@Setter
public class SetAvailabilityRequest {

    @NotNull
    @Valid
    private List<AvailabilitySlotDto> slots;
}
