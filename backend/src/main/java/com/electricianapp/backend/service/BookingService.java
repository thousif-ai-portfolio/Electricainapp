package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.booking.BookingDetailResponse;
import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.booking.CreateBookingRequest;
import com.electricianapp.backend.entity.*;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    /** Statuses in which a booking occupies the electrician's time. */
    private static final List<BookingStatus> BUSY = List.of(BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS);
    private static final int DEFAULT_DURATION_MINUTES = 60;

    private final BookingRepository bookingRepository;
    private final BookingStatusHistoryRepository historyRepository;
    private final CustomerRepository customerRepository;
    private final ElectricianRepository electricianRepository;
    private final AddressRepository addressRepository;
    private final ElectricalServiceRepository electricalServiceRepository;
    private final ElectricianServiceRepository electricianServiceRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final ElectricianAvailabilityRepository availabilityRepository;
    private final PaymentRepository paymentRepository;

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
            checkAvailability(electrician, request);
            Booking requested = Booking.builder()
                    .service(service)
                    .bookingDate(request.getBookingDate())
                    .preferredTime(request.getPreferredTime())
                    .build();
            checkNoClash(electrician, requested);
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
                .problemPhoto(request.getProblemPhoto())
                .status(BookingStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .contactPhone(request.getContactPhone())
                .contactEmail(request.getContactEmail())
                .totalAmount(amount)
                .build();
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.PENDING, userId);

        if (electrician != null) {
            notificationService.notify(electrician.getUser().getId(),
                    "New booking request: " + service.getServiceName()
                            + " from " + customer.getUser().getName());
        }

        return BookingResponse.from(booking);
    }

    public List<BookingResponse> listForCustomer(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
        return withPayments(bookingRepository.findByCustomerId(customer.getId()));
    }

    public List<BookingResponse> listForElectrician(Long userId) {
        Electrician electrician = electricianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician profile not found"));
        return withPayments(bookingRepository.findByElectricianId(electrician.getId()));
    }

    /**
     * Attach each booking's payment (if any) using ONE extra query, so the client
     * can tell a settled booking from an unpaid one instead of guessing.
     */
    private List<BookingResponse> withPayments(List<Booking> bookings) {
        if (bookings.isEmpty()) return List.of();
        Map<Long, Payment> byBookingId = paymentRepository
                .findByBookingIdIn(bookings.stream().map(Booking::getId).toList())
                .stream()
                .collect(Collectors.toMap(p -> p.getBooking().getId(), p -> p, (a, b) -> a));
        return bookings.stream()
                .map(b -> BookingResponse.from(b, byBookingId.get(b.getId())))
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
        checkNoClash(electrician, booking);

        booking.setElectrician(electrician);
        booking.setStatus(BookingStatus.ACCEPTED);
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.ACCEPTED, userId);

        notificationService.notify(booking.getCustomer().getUser().getId(),
                "Your booking for " + booking.getService().getServiceName()
                        + " was accepted by " + electrician.getUser().getName());

        return BookingResponse.from(booking);
    }

    @Transactional
    public BookingResponse reject(Long userId, Long bookingId) {
        Booking booking = findBooking(bookingId);
        requireAssignedElectrician(userId, booking);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only a pending booking can be rejected");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.CANCELLED, userId);

        notificationService.notify(booking.getCustomer().getUser().getId(),
                "Your booking for " + booking.getService().getServiceName() + " was declined");

        return BookingResponse.from(booking);
    }

    @Transactional
    public BookingResponse updateStatus(Long userId, Long bookingId, BookingStatus newStatus) {
        Booking booking = findBooking(bookingId);
        requireAssignedElectrician(userId, booking);
        validateTransition(booking.getStatus(), newStatus);
        booking.setStatus(newStatus);
        booking = bookingRepository.save(booking);
        recordHistory(booking, newStatus, userId);

        String statusText = newStatus == BookingStatus.IN_PROGRESS ? "in progress"
                : newStatus.name().toLowerCase();
        notificationService.notify(booking.getCustomer().getUser().getId(),
                "Your " + booking.getService().getServiceName() + " booking is now " + statusText);

        return BookingResponse.from(booking);
    }

    /** Customer cancels their own booking (only while PENDING or ACCEPTED). */
    @Transactional
    public BookingResponse cancelByCustomer(Long userId, Long bookingId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));
        Booking booking = findBooking(bookingId);

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new BadRequestException("This booking does not belong to you");
        }
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.ACCEPTED) {
            throw new BadRequestException("Only a pending or accepted booking can be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking = bookingRepository.save(booking);
        recordHistory(booking, BookingStatus.CANCELLED, userId);

        if (booking.getElectrician() != null) {
            notificationService.notify(booking.getElectrician().getUser().getId(),
                    "Booking for " + booking.getService().getServiceName()
                            + " was cancelled by " + customer.getUser().getName());
        }

        return BookingResponse.from(booking);
    }

    /** Full detail + status timeline. Visible to the owning customer, the assigned electrician, or an admin. */
    public BookingDetailResponse getDetail(Long userId, String role, Long bookingId) {
        Booking booking = findBooking(bookingId);

        boolean isAdmin = Role.ADMIN.name().equals(role);
        boolean isOwner = customerRepository.findByUserId(userId)
                .map(c -> c.getId().equals(booking.getCustomer().getId()))
                .orElse(false);
        boolean isAssigned = booking.getElectrician() != null && electricianRepository.findByUserId(userId)
                .map(e -> e.getId().equals(booking.getElectrician().getId()))
                .orElse(false);
        if (!isAdmin && !isOwner && !isAssigned) {
            throw new BadRequestException("You don't have access to this booking");
        }

        List<BookingDetailResponse.HistoryItem> history =
                historyRepository.findByBookingIdOrderByChangedAtAsc(bookingId).stream()
                        .map(h -> BookingDetailResponse.HistoryItem.builder()
                                .status(h.getStatus())
                                .changedAt(h.getChangedAt())
                                .changedByName(userRepository.findById(h.getChangedBy())
                                        .map(User::getName)
                                        .orElse("Unknown"))
                                .build())
                        .toList();

        return BookingDetailResponse.from(booking, history,
                paymentRepository.findByBookingId(bookingId).orElse(null));
    }

    /**
     * If the electrician has defined working hours, the requested time must fall
     * inside one of that weekday's windows. No hours defined = always available.
     */
    private void checkAvailability(Electrician electrician, CreateBookingRequest request) {
        var slots = availabilityRepository
                .findByElectricianIdOrderByDayOfWeekAscStartTimeAsc(electrician.getId());
        if (slots.isEmpty()) return;

        var day = request.getBookingDate().getDayOfWeek();
        var time = request.getPreferredTime() != null
                ? request.getPreferredTime()
                : request.getBookingDate().toLocalTime();

        boolean available = slots.stream().anyMatch(s ->
                s.getDayOfWeek() == day
                        && !time.isBefore(s.getStartTime())
                        && time.isBefore(s.getEndTime()));
        if (!available) {
            String hours = slots.stream()
                    .map(s -> s.getDayOfWeek() + " " + s.getStartTime() + "-" + s.getEndTime())
                    .reduce((a, b) -> a + ", " + b)
                    .orElse("");
            throw new BadRequestException(
                    "This electrician is not available at that time. Working hours: " + hours);
        }
    }

    /** The electrician must not already have an accepted/in-progress job overlapping this one. */
    private void checkNoClash(Electrician electrician, Booking candidate) {
        if (candidate.getBookingDate() == null) return; // undated (legacy) rows can't clash
        LocalDateTime start = startOf(candidate);
        LocalDateTime end = start.plusMinutes(durationOf(candidate));
        // Longest job is a working day, so looking one day either side is enough.
        bookingRepository.findByElectricianIdAndStatusInAndBookingDateBetween(
                        electrician.getId(), BUSY, start.minusDays(1), end.plusDays(1))
                .stream()
                .filter(b -> b.getBookingDate() != null && !b.getId().equals(candidate.getId()))
                .filter(b -> start.isBefore(startOf(b).plusMinutes(durationOf(b))) && startOf(b).isBefore(end))
                .findFirst()
                .ifPresent(b -> {
                    throw new BadRequestException("The electrician already has a job at that time ("
                            + startOf(b).toLocalDate() + " " + startOf(b).toLocalTime() + ")");
                });
    }

    /** Same rule as checkAvailability: preferredTime, when set, overrides bookingDate's time. */
    private static LocalDateTime startOf(Booking b) {
        return b.getPreferredTime() != null
                ? b.getBookingDate().toLocalDate().atTime(b.getPreferredTime())
                : b.getBookingDate();
    }

    private static int durationOf(Booking b) {
        Integer minutes = b.getService() == null ? null : b.getService().getDurationMinutes();
        return minutes != null ? minutes : DEFAULT_DURATION_MINUTES;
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

    /** Only the electrician assigned to a booking may reject it or move its status. */
    private void requireAssignedElectrician(Long userId, Booking booking) {
        boolean isAssigned = booking.getElectrician() != null && electricianRepository.findByUserId(userId)
                .map(e -> e.getId().equals(booking.getElectrician().getId()))
                .orElse(false);
        if (!isAssigned) {
            throw new BadRequestException("Only the electrician assigned to this booking can do that");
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
