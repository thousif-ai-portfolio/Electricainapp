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
import java.util.List;

/** Full booking view: everything on the card plus address and the status timeline. */
@Getter
@Builder
@AllArgsConstructor
public class BookingDetailResponse {
    private Long id;
    private String customerName;
    private String electricianName;
    private String serviceName;
    private String categoryName;
    private String addressLine;
    private String city;
    private String pincode;
    private LocalDateTime bookingDate;
    private LocalTime preferredTime;
    private String problemDescription;
    private String problemPhoto;
    private BookingStatus status;
    private String paymentMethod;
    private String contactPhone;
    private String contactEmail;
    private BigDecimal totalAmount;
    private PaymentStatus paymentStatus;
    private LocalDateTime paidAt;
    private List<HistoryItem> history;

    @Getter
    @Builder
    @AllArgsConstructor
    public static class HistoryItem {
        private BookingStatus status;
        private LocalDateTime changedAt;
        private String changedByName;
    }

    public static BookingDetailResponse from(Booking b, List<HistoryItem> history, Payment payment) {
        return BookingDetailResponse.builder()
                .id(b.getId())
                .customerName(b.getCustomer().getUser().getName())
                .electricianName(b.getElectrician() != null ? b.getElectrician().getUser().getName() : null)
                .serviceName(b.getService().getServiceName())
                .categoryName(b.getService().getCategory().getCategoryName())
                .addressLine(b.getAddress().getAddressLine1()
                        + (b.getAddress().getAddressLine2() != null && !b.getAddress().getAddressLine2().isBlank()
                            ? ", " + b.getAddress().getAddressLine2() : ""))
                .city(b.getAddress().getCity())
                .pincode(b.getAddress().getPincode())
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
                .history(history)
                .build();
    }
}
