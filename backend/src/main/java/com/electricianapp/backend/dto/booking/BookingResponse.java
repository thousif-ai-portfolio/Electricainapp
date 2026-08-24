package com.electricianapp.backend.dto.booking;

import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Getter
@Builder
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private String customerName;
    private String electricianName;
    private String serviceName;
    private String addressCity;
    private LocalDateTime bookingDate;
    private LocalTime preferredTime;
    private String problemDescription;
    private String problemPhoto;
    private BookingStatus status;
    private String paymentMethod;
    private String contactPhone;
    private String contactEmail;
    private BigDecimal totalAmount;

    // Payment state, so the UI never has to guess whether a booking is settled.
    // null = no payment row exists yet.
    private PaymentStatus paymentStatus;
    private LocalDateTime paidAt;

    public static BookingResponse from(Booking b) {
        return from(b, null);
    }

    public static BookingResponse from(Booking b, Payment payment) {
        return BookingResponse.builder()
                .id(b.getId())
                .customerName(b.getCustomer().getUser().getName())
                .electricianName(b.getElectrician() != null ? b.getElectrician().getUser().getName() : null)
                .serviceName(b.getService().getServiceName())
                .addressCity(b.getAddress().getCity())
                .bookingDate(b.getBookingDate())
                .preferredTime(b.getPreferredTime())
                .problemDescription(b.getProblemDescription())
                .problemPhoto(b.getProblemPhoto())
                .status(b.getStatus())
                .paymentMethod(b.getPaymentMethod())
                .contactPhone(b.getContactPhone())
                .contactEmail(b.getContactEmail())
                .totalAmount(b.getTotalAmount())
                .paymentStatus(payment != null ? payment.getPaymentStatus() : null)
                .paidAt(payment != null ? payment.getPaidAt() : null)
                .build();
    }
}
