package com.electricianapp.backend.dto.booking;

import com.electricianapp.backend.entity.enums.BookingStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateBookingStatusRequest {

    @NotNull
    private BookingStatus status;
}
