package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.payment.CreatePaymentRequest;
import com.electricianapp.backend.dto.payment.PaymentResponse;
import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.Customer;
import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.payment.PaymentGateway;
import com.electricianapp.backend.repository.BookingRepository;
import com.electricianapp.backend.repository.CustomerRepository;
import com.electricianapp.backend.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final PaymentGateway paymentGateway;
    private final NotificationService notificationService;

    @Transactional
    public PaymentResponse pay(Long userId, CreatePaymentRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new BadRequestException("This booking does not belong to you");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("Booking must be completed before payment");
        }
        if (paymentRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new BadRequestException("This booking has already been paid for");
        }

        // Charge through the gateway — the transaction id comes from the gateway,
        // never from the client.
        PaymentGateway.Result result = paymentGateway.charge(
                booking.getId(), booking.getTotalAmount(), request.getPaymentMethod());

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(booking.getTotalAmount())
                .paymentMethod(request.getPaymentMethod())
                .transactionId(result.transactionId())
                .paymentStatus(result.success() ? PaymentStatus.SUCCESS : PaymentStatus.FAILED)
                .paidAt(result.success() ? LocalDateTime.now() : null)
                .build();
        payment = paymentRepository.save(payment);

        if (!result.success()) {
            throw new BadRequestException("Payment failed — please try again");
        }

        if (booking.getElectrician() != null) {
            notificationService.notify(booking.getElectrician().getUser().getId(),
                    "Payment of ₹" + payment.getAmount() + " received for "
                            + booking.getService().getServiceName());
        }

        return PaymentResponse.from(payment);
    }
}
