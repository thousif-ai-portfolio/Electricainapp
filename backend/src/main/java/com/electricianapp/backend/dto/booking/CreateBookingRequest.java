package com.electricianapp.backend.dto.booking;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Setter
public class CreateBookingRequest {

    @NotNull
    private Long serviceId;

    private Long electricianId; // optional: customer can request a specific electrician

    @NotNull
    private Long addressId;

    @NotNull
    @Future(message = "Booking date must be in the future")
    private LocalDateTime bookingDate;

    private LocalTime preferredTime;

    private String problemDescription;

    // URL returned by POST /api/files (optional photo of the problem)
    private String problemPhoto;

    // How the customer intends to pay: UPI / CARD / PAY_AFTER_SERVICE
    @Pattern(regexp = "UPI|CARD|PAY_AFTER_SERVICE", message = "must be UPI, CARD or PAY_AFTER_SERVICE")
    private String paymentMethod;

    // Contact details for this booking (pre-filled from the account, editable)
    private String contactPhone;

    @Email
    private String contactEmail;
}
