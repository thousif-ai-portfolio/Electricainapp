package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.booking.CreateBookingRequest;
import com.electricianapp.backend.entity.*;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private BookingStatusHistoryRepository historyRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private ElectricianRepository electricianRepository;
    @Mock private AddressRepository addressRepository;
    @Mock private ElectricalServiceRepository electricalServiceRepository;
    @Mock private ElectricianServiceRepository electricianServiceRepository;
    @Mock private NotificationService notificationService;
    @Mock private UserRepository userRepository;
    @Mock private ElectricianAvailabilityRepository availabilityRepository;
    @Mock private PaymentRepository paymentRepository;

    @InjectMocks private BookingService bookingService;

    private User customerUser;
    private Customer customer;
    private User electricianUser;
    private Electrician approvedElectrician;
    private Electrician unapprovedElectrician;
    private ElectricalService service;
    private Address address;

    @BeforeEach
    void setUp() {
        customerUser = User.builder().id(1L).name("Cust").role(Role.CUSTOMER).build();
        customer = Customer.builder().id(10L).user(customerUser).build();

        electricianUser = User.builder().id(2L).name("Elec").role(Role.ELECTRICIAN).build();
        approvedElectrician = Electrician.builder().id(20L).user(electricianUser).isApproved(true).build();
        unapprovedElectrician = Electrician.builder().id(21L).user(electricianUser).isApproved(false).build();

        ServiceCategory category = ServiceCategory.builder().id(30L).categoryName("Installation").build();
        service = ElectricalService.builder()
                .id(40L).category(category).serviceName("Fan Installation")
                .basePrice(new BigDecimal("500.00")).build();

        address = Address.builder().id(50L).customer(customer).city("Bengaluru").build();
    }

    private CreateBookingRequest request(Long electricianId) {
        CreateBookingRequest r = new CreateBookingRequest();
        r.setServiceId(service.getId());
        r.setAddressId(address.getId());
        r.setBookingDate(LocalDateTime.now().plusDays(1));
        r.setElectricianId(electricianId);
        return r;
    }

    // ---------- createBooking ----------

    @Test
    void createBooking_usesBasePrice_whenNoElectricianRequested() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(electricalServiceRepository.findById(40L)).thenReturn(Optional.of(service));
        when(addressRepository.findById(50L)).thenReturn(Optional.of(address));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.createBooking(1L, request(null));

        assertEquals(new BigDecimal("500.00"), response.getTotalAmount());
        assertEquals(BookingStatus.PENDING, response.getStatus());
        verify(historyRepository).save(any(BookingStatusHistory.class));
    }

    @Test
    void createBooking_usesElectricianPrice_whenTheyPricedTheService() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(electricalServiceRepository.findById(40L)).thenReturn(Optional.of(service));
        when(addressRepository.findById(50L)).thenReturn(Optional.of(address));
        when(electricianRepository.findById(20L)).thenReturn(Optional.of(approvedElectrician));
        when(electricianServiceRepository.findByElectricianId(20L)).thenReturn(List.of(
                ElectricianService.builder()
                        .electrician(approvedElectrician).service(service)
                        .price(new BigDecimal("650.00")).build()));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.createBooking(1L, request(20L));

        assertEquals(new BigDecimal("650.00"), response.getTotalAmount());
    }

    @Test
    void createBooking_rejectsUnapprovedElectrician() {
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(electricalServiceRepository.findById(40L)).thenReturn(Optional.of(service));
        when(addressRepository.findById(50L)).thenReturn(Optional.of(address));
        when(electricianRepository.findById(21L)).thenReturn(Optional.of(unapprovedElectrician));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> bookingService.createBooking(1L, request(21L)));
        assertTrue(ex.getMessage().contains("not approved"));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void createBooking_rejectsAddressOfAnotherCustomer() {
        Customer other = Customer.builder().id(99L).user(customerUser).build();
        Address foreignAddress = Address.builder().id(50L).customer(other).build();
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(electricalServiceRepository.findById(40L)).thenReturn(Optional.of(service));
        when(addressRepository.findById(50L)).thenReturn(Optional.of(foreignAddress));

        assertThrows(BadRequestException.class,
                () -> bookingService.createBooking(1L, request(null)));
    }

    // ---------- accept ----------

    @Test
    void accept_setsElectricianAndStatus_forApprovedElectrician() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .status(BookingStatus.PENDING).build();
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.accept(2L, 60L);

        assertEquals(BookingStatus.ACCEPTED, response.getStatus());
        assertEquals("Elec", response.getElectricianName());
    }

    @Test
    void accept_blocksUnapprovedElectrician() {
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(unapprovedElectrician));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> bookingService.accept(2L, 60L));
        assertTrue(ex.getMessage().contains("not approved"));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void accept_rejectsNonPendingBooking() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .status(BookingStatus.COMPLETED).build();
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));

        assertThrows(BadRequestException.class, () -> bookingService.accept(2L, 60L));
    }

    // ---------- status transitions ----------

    @Test
    void updateStatus_allowsAcceptedToInProgress() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).electrician(approvedElectrician)
                .service(service).address(address)
                .status(BookingStatus.ACCEPTED).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.updateStatus(2L, 60L, BookingStatus.IN_PROGRESS);

        assertEquals(BookingStatus.IN_PROGRESS, response.getStatus());
    }

    @Test
    void updateStatus_rejectsPendingToCompleted() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).electrician(approvedElectrician)
                .service(service).address(address)
                .status(BookingStatus.PENDING).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));

        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> bookingService.updateStatus(2L, 60L, BookingStatus.COMPLETED));
        assertTrue(ex.getMessage().contains("Cannot move booking"));
    }

    // ---------- customer cancellation ----------

    @Test
    void cancelByCustomer_cancelsOwnPendingBooking() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .status(BookingStatus.PENDING).build();
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.cancelByCustomer(1L, 60L);

        assertEquals(BookingStatus.CANCELLED, response.getStatus());
        verify(historyRepository).save(any(BookingStatusHistory.class));
    }

    @Test
    void cancelByCustomer_rejectsCompletedBooking() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .status(BookingStatus.COMPLETED).build();
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));

        assertThrows(BadRequestException.class, () -> bookingService.cancelByCustomer(1L, 60L));
        verify(bookingRepository, never()).save(any());
    }

    // ---------- reject ----------

    @Test
    void reject_cancelsPendingBooking() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).electrician(approvedElectrician)
                .service(service).address(address)
                .status(BookingStatus.PENDING).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponse response = bookingService.reject(2L, 60L);

        assertEquals(BookingStatus.CANCELLED, response.getStatus());
    }

    // ---------- authorization: only the assigned electrician ----------

    private Booking assignedBooking(BookingStatus status) {
        return Booking.builder()
                .id(60L).customer(customer).electrician(approvedElectrician)
                .service(service).address(address)
                .status(status).build();
    }

    private void assertBlocked(Runnable call) {
        BadRequestException ex = assertThrows(BadRequestException.class, call::run);
        assertTrue(ex.getMessage().contains("Only the electrician assigned"));
        verify(bookingRepository, never()).save(any());
        verify(historyRepository, never()).save(any());
    }

    @Test
    void reject_blocksCustomer() {
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(assignedBooking(BookingStatus.PENDING)));
        when(electricianRepository.findByUserId(1L)).thenReturn(Optional.empty());

        assertBlocked(() -> bookingService.reject(1L, 60L));
    }

    @Test
    void reject_blocksOtherElectrician() {
        User otherUser = User.builder().id(3L).name("Other").role(Role.ELECTRICIAN).build();
        Electrician other = Electrician.builder().id(22L).user(otherUser).isApproved(true).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(assignedBooking(BookingStatus.PENDING)));
        when(electricianRepository.findByUserId(3L)).thenReturn(Optional.of(other));

        assertBlocked(() -> bookingService.reject(3L, 60L));
    }

    @Test
    void reject_blocksUnassignedBooking() {
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .status(BookingStatus.PENDING).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));

        assertBlocked(() -> bookingService.reject(2L, 60L));
    }

    @Test
    void updateStatus_blocksCustomerCompletingOwnBooking() {
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(assignedBooking(BookingStatus.IN_PROGRESS)));
        when(electricianRepository.findByUserId(1L)).thenReturn(Optional.empty());

        assertBlocked(() -> bookingService.updateStatus(1L, 60L, BookingStatus.COMPLETED));
    }

    @Test
    void updateStatus_blocksOtherElectrician() {
        User otherUser = User.builder().id(3L).name("Other").role(Role.ELECTRICIAN).build();
        Electrician other = Electrician.builder().id(22L).user(otherUser).isApproved(true).build();
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(assignedBooking(BookingStatus.ACCEPTED)));
        when(electricianRepository.findByUserId(3L)).thenReturn(Optional.of(other));

        assertBlocked(() -> bookingService.updateStatus(3L, 60L, BookingStatus.IN_PROGRESS));
    }

    // ---------- double booking ----------

    private void electricianAlreadyBusyAt(LocalDateTime start) {
        Booking busy = Booking.builder()
                .id(70L).customer(customer).electrician(approvedElectrician)
                .service(service).address(address)
                .bookingDate(start).status(BookingStatus.ACCEPTED).build();
        when(bookingRepository.findByElectricianIdAndStatusInAndBookingDateBetween(
                eq(20L), anyCollection(), any(), any())).thenReturn(List.of(busy));
    }

    @Test
    void accept_blocksJobOverlappingAnAcceptedOne() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        service.setDurationMinutes(60);
        electricianAlreadyBusyAt(start);
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .bookingDate(start.plusMinutes(30)).status(BookingStatus.PENDING).build();
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));

        BadRequestException ex = assertThrows(BadRequestException.class, () -> bookingService.accept(2L, 60L));
        assertTrue(ex.getMessage().contains("already has a job"));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    void accept_allowsJobRightAfterAnAcceptedOne() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        service.setDurationMinutes(60);
        electricianAlreadyBusyAt(start);
        Booking booking = Booking.builder()
                .id(60L).customer(customer).service(service).address(address)
                .bookingDate(start.plusMinutes(60)).status(BookingStatus.PENDING).build();
        when(electricianRepository.findByUserId(2L)).thenReturn(Optional.of(approvedElectrician));
        when(bookingRepository.findById(60L)).thenReturn(Optional.of(booking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        assertEquals(BookingStatus.ACCEPTED, bookingService.accept(2L, 60L).getStatus());
    }

    @Test
    void createBooking_blocksRequestedElectricianWhoIsBusy() {
        CreateBookingRequest r = request(20L);
        service.setDurationMinutes(60);
        electricianAlreadyBusyAt(r.getBookingDate().minusMinutes(15));
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(electricalServiceRepository.findById(40L)).thenReturn(Optional.of(service));
        when(addressRepository.findById(50L)).thenReturn(Optional.of(address));
        when(electricianRepository.findById(20L)).thenReturn(Optional.of(approvedElectrician));

        assertThrows(BadRequestException.class, () -> bookingService.createBooking(1L, r));
        verify(bookingRepository, never()).save(any());
    }
}
