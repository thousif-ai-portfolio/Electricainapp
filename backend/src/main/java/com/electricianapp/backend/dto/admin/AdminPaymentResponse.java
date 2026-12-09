package com.electricianapp.backend.dto.admin;

import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
public class AdminPaymentResponse {
    private Long id;
    private Long bookingId;
    private String serviceName;
    private String customerName;
    private String electricianName;
    private BigDecimal amount;
    private String paymentMethod;
    private String transactionId;
    private PaymentStatus paymentStatus;
    private LocalDateTime paidAt;

    public static AdminPaymentResponse from(Payment p) {
        var booking = p.getBooking();
        return AdminPaymentResponse.builder()
                .id(p.getId())
                .bookingId(booking.getId())
                .serviceName(booking.getService().getServiceName())
                .customerName(booking.getCustomer().getUser().getName())
                .electricianName(booking.getElectrician() != null
                        ? booking.getElectrician().getUser().getName() : null)
                .amount(p.getAmount())
                .paymentMethod(p.getPaymentMethod())
                .transactionId(p.getTransactionId())
                .paymentStatus(p.getPaymentStatus())
                .paidAt(p.getPaidAt())
                .build();
    }
}
