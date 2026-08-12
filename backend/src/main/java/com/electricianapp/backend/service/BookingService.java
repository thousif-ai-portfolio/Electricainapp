package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.booking.CreateBookingRequest;
import com.electricianapp.backend.entity.*;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingStatusHistoryRepository historyRepository;
    private final CustomerRepository customerRepository;
    private final ElectricianRepository electricianRepository;
    private final AddressRepository addressRepository;
    private final ElectricalServiceRepository electricalServiceRepository;
    private final ElectricianServiceRepository electricianServiceRepository;

    @Transactional
    public BookingResponse createBooking(Long userId, CreateBookingRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));

        ElectricalService service = electricalServiceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));
        if (!address.getCustomer().getId().equals(customer.getId())) {
            throw new BadRequestException("Address does not belong to this customer");
        }

        Electrician electrician = null;
        BigDecimal amount = service.getBasePrice();
        if (request.getElectricianId() != null) {
            electrician = electricianRepository.findById(request.getElectricianId())
                    .orElseThrow(() -> new ResourceNotFoundException("Electrician not found"));
            if (!Boolean.TRUE.equals(electrician.getIsApproved())) {
                throw new BadRequestException("This electrician is not approved yet");
            }
            amount = electricianServiceRepository.findByElectricianId(electrician.getId()).stream()
                    .filter(link -> link.getService().getId().equals(service.getId()))
                    .findFirst()
                    .map(ElectricianService::getPrice)
                    .orElse(service.getBasePrice());
        }

        Booking booking = Booking.builder()
                .customer(customer)
                .electrician(electrician)
                .service(service)
                .address(address)
                .bookingDate(request.getBookingDate())
                .preferredTime(request.getPreferredTime())
                .problemDescription(request.getProblemDescription())
                .status(BookingStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .contactPhone(request.getContactPhone())
                .contactEmail(request.getContactEmail())
                .totalAmount(amount)
                .build();
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.PENDING, userId);

        return BookingResponse.from(booking);
    }

    public List<BookingResponse> listForCustomer(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
        return bookingRepository.findByCustomerId(customer.getId()).stream()
                .map(BookingResponse::from)
                .toList();
    }

    public List<BookingResponse> listForElectrician(Long userId) {
        Electrician electrician = electricianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician profile not found"));
        return bookingRepository.findByElectricianId(electrician.getId()).stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Transactional
    public BookingResponse accept(Long userId, Long bookingId) {
        Electrician electrician = electricianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician profile not found"));
        if (!Boolean.TRUE.equals(electrician.getIsApproved())) {
            throw new BadRequestException("Your account is not approved yet — an admin must approve you before you can accept bookings");
        }
        Booking booking = findBooking(bookingId);

        if (booking.getElectrician() != null && !booking.getElectrician().getId().equals(electrician.getId())) {
            throw new BadRequestException("This booking is already assigned to another electrician");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only a pending booking can be accepted");
        }

        booking.setElectrician(electrician);
        booking.setStatus(BookingStatus.ACCEPTED);
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.ACCEPTED, userId);

        return BookingResponse.from(booking);
    }

    @Transactional
    public BookingResponse reject(Long userId, Long bookingId) {
        Booking booking = findBooking(bookingId);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only a pending booking can be rejected");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.CANCELLED, userId);
        return BookingResponse.from(booking);
    }

    @Transactional
    public BookingResponse updateStatus(Long userId, Long bookingId, BookingStatus newStatus) {
        Booking booking = findBooking(bookingId);
        validateTransition(booking.getStatus(), newStatus);
        booking.setStatus(newStatus);
        booking = bookingRepository.save(booking);
        recordHistory(booking, newStatus, userId);
        return BookingResponse.from(booking);
    }

    private void validateTransition(BookingStatus from, BookingStatus to) {
        boolean valid = switch (from) {
            case ACCEPTED -> to == BookingStatus.IN_PROGRESS || to == BookingStatus.CANCELLED;
            case IN_PROGRESS -> to == BookingStatus.COMPLETED;
            default -> false;
        };
        if (!valid) {
            throw new BadRequestException("Cannot move booking from " + from + " to " + to);
        }
    }

    private Booking findBooking(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
    }

    private void recordHistory(Booking booking, BookingStatus status, Long changedBy) {
        historyRepository.save(BookingStatusHistory.builder()
                .booking(booking)
                .status(status)
                .changedBy(changedBy)
                .build());
    }
}
