package com.electricianapp.backend.dto.booking;

import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.enums.BookingStatus;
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
    private BookingStatus status;
    private String paymentMethod;
    private String contactPhone;
    private String contactEmail;
    private BigDecimal totalAmount;

    public static BookingResponse from(Booking b) {
        return BookingResponse.builder()
                .id(b.getId())
                .customerName(b.getCustomer().getUser().getName())
                .electricianName(b.getElectrician() != null ? b.getElectrician().getUser().getName() : null)
                .serviceName(b.getService().getServiceName())
                .addressCity(b.getAddress().getCity())
                .bookingDate(b.getBookingDate())
                .preferredTime(b.getPreferredTime())
                .problemDescription(b.getProblemDescription())
                .status(b.getStatus())
                .paymentMethod(b.getPaymentMethod())
                .contactPhone(b.getContactPhone())
                .contactEmail(b.getContactEmail())
                .totalAmount(b.getTotalAmount())
                .build();
    }
}
