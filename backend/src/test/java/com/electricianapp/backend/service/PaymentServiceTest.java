package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.payment.CreatePaymentRequest;
import com.electricianapp.backend.dto.payment.PaymentResponse;
import com.electricianapp.backend.entity.*;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.payment.PaymentGateway;
import com.electricianapp.backend.repository.BookingRepository;
import com.electricianapp.backend.repository.CustomerRepository;
import com.electricianapp.backend.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private PaymentGateway paymentGateway;
    @Mock private NotificationService notificationService;

    @InjectMocks private PaymentService paymentService;

    private Customer customer;
    private Booking completedBooking;

    @BeforeEach
    void setUp() {
        User user = User.builder().id(1L).name("Cust").role(Role.CUSTOMER).build();
        customer = Customer.builder().id(10L).user(user).build();
        completedBooking = Booking.builder()
                .id(60L).customer(customer)
                .status(BookingStatus.COMPLETED)
                .totalAmount(new BigDecimal("500.00"))
                .build();
    }

    private CreatePaymentRequest request() {
        CreatePaymentRequest r = new CreatePaymentRequest();
        r.setBookingId(60L);
        r.setPaymentMethod("UPI");
        return r;
    }

    @Test
    void pay_usesGatewayTransactionId_onSuccess() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));
        when(paymentRepository.findByBookingId(60L)).thenReturn(Optional.empty());
        when(paymentGateway.charge(anyLong(), any(BigDecimal.class), anyString()))
                .thenReturn(new PaymentGateway.Result("GW-123", true));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.pay(1L, request());

        assertEquals("GW-123", response.getTransactionId());
        assertEquals(PaymentStatus.SUCCESS, response.getPaymentStatus());
        assertEquals(new BigDecimal("500.00"), response.getAmount());
        assertNotNull(response.getPaidAt());
    }

    @Test
    void pay_recordsFailedPayment_andThrows_whenGatewayFails() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));
        when(paymentRepository.findByBookingId(60L)).thenReturn(Optional.empty());
        when(paymentGateway.charge(anyLong(), any(BigDecimal.class), anyString()))
                .thenReturn(new PaymentGateway.Result("GW-FAIL", false));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThrows(BadRequestException.class, () -> paymentService.pay(1L, request()));
        // The failed attempt is still persisted for the audit trail.
        verify(paymentRepository).save(any(Payment.class));
    }

    @Test
    void pay_rejectsBookingThatIsNotCompleted() {
        completedBooking.setStatus(BookingStatus.IN_PROGRESS);
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));

        assertThrows(BadRequestException.class, () -> paymentService.pay(1L, request()));
        verify(paymentGateway, never()).charge(anyLong(), any(), anyString());
    }

    @Test
    void pay_rejectsDoublePayment() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));
        when(paymentRepository.findByBookingId(60L)).thenReturn(Optional.of(Payment.builder().build()));

        assertThrows(BadRequestException.class, () -> paymentService.pay(1L, request()));
        verify(paymentGateway, never()).charge(anyLong(), any(), anyString());
    }

    @Test
    void pay_rejectsAnotherCustomersBooking() {
        Customer stranger = Customer.builder().id(99L)
                .user(User.builder().id(5L).build()).build();
        when(customerRepository.findByUserId(5L)).thenReturn(Optional.of(stranger));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));

        CreatePaymentRequest r = request();
        assertThrows(BadRequestException.class, () -> paymentService.pay(5L, r));
        verify(paymentGateway, never()).charge(anyLong(), any(), anyString());
    }

    @Test
    void pay_retriesOnTheSameRecord_afterAFailedAttempt() {
        Payment failed = Payment.builder().id(5L).booking(completedBooking)
                .paymentStatus(PaymentStatus.FAILED).transactionId("GW-FAIL").build();
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(completedBooking));
        when(paymentRepository.findByBookingId(60L)).thenReturn(Optional.of(failed));
        when(paymentGateway.charge(anyLong(), any(BigDecimal.class), anyString()))
                .thenReturn(new PaymentGateway.Result("GW-OK", true));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentResponse response = paymentService.pay(1L, request());

        assertEquals(PaymentStatus.SUCCESS, response.getPaymentStatus());
        assertEquals("GW-OK", response.getTransactionId());
        verify(paymentRepository).save(same(failed));
    }
}
