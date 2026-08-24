package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.booking.BookingDetailResponse;
import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.booking.CreateBookingRequest;
import com.electricianapp.backend.dto.booking.UpdateBookingStatusRequest;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final CurrentUser currentUser;

    @PostMapping
    public BookingResponse create(@Valid @RequestBody CreateBookingRequest request) {
        return bookingService.createBooking(currentUser.userId(), request);
    }

    @GetMapping("/customer/me")
    public List<BookingResponse> myBookingsAsCustomer() {
        return bookingService.listForCustomer(currentUser.userId());
    }

    @GetMapping("/electrician/me")
    public List<BookingResponse> myBookingsAsElectrician() {
        return bookingService.listForElectrician(currentUser.userId());
    }

    /** Full detail with the status-history timeline. */
    @GetMapping("/{id}")
    public BookingDetailResponse detail(@PathVariable Long id) {
        return bookingService.getDetail(currentUser.userId(), currentUser.get().getRole(), id);
    }

    /** Customer cancels their own booking (PENDING or ACCEPTED only). */
    @PatchMapping("/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id) {
        return bookingService.cancelByCustomer(currentUser.userId(), id);
    }

    @PatchMapping("/{id}/accept")
    public BookingResponse accept(@PathVariable Long id) {
        return bookingService.accept(currentUser.userId(), id);
    }

    @PatchMapping("/{id}/reject")
    public BookingResponse reject(@PathVariable Long id) {
        return bookingService.reject(currentUser.userId(), id);
    }

    @PatchMapping("/{id}/status")
    public BookingResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateBookingStatusRequest request) {
        return bookingService.updateStatus(currentUser.userId(), id, request.getStatus());
    }
}
