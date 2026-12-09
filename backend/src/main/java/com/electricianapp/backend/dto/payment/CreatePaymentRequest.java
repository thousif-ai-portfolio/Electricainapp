package com.electricianapp.backend.dto.payment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreatePaymentRequest {

    @NotNull
    private Long bookingId;

    @NotBlank
    private String paymentMethod;

    // transactionId intentionally absent — it is generated server-side by the
    // payment gateway; clients must not supply it.
}
