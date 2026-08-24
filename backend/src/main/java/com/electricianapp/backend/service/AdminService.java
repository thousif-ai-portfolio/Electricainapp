package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.admin.*;
import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.review.ReviewResponse;
import com.electricianapp.backend.entity.ElectricalService;
import com.electricianapp.backend.entity.Electrician;
import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.ServiceCategory;
import com.electricianapp.backend.entity.User;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ElectricianRepository electricianRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final ElectricalServiceRepository serviceRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;

    // ---------- Users ----------

    public Page<AdminUserResponse> listUsers(Role role, Pageable pageable) {
        Page<User> users = role != null
                ? userRepository.findByRole(role, pageable)
                : userRepository.findAll(pageable);
        return users.map(AdminUserResponse::from);
    }

    @Transactional
    public AdminUserResponse setUserActive(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getRole() == Role.ADMIN) {
            throw new BadRequestException("Admin accounts cannot be disabled");
        }
        user.setIsActive(active);
        return AdminUserResponse.from(userRepository.save(user));
    }

    // ---------- Electricians (approval) ----------

    public List<AdminElectricianResponse> listElectricians(Boolean approved) {
        List<Electrician> electricians = approved != null
                ? electricianRepository.findByIsApproved(approved)
                : electricianRepository.findAll();
        return electricians.stream().map(AdminElectricianResponse::from).toList();
    }

    @Transactional
    public AdminElectricianResponse setElectricianApproval(Long electricianId, boolean approved) {
        Electrician electrician = electricianRepository.findById(electricianId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician not found"));
        electrician.setIsApproved(approved);
        return AdminElectricianResponse.from(electricianRepository.save(electrician));
    }

    // ---------- Catalog: categories ----------

    public List<AdminCategoryResponse> listCategories() {
        return categoryRepository.findAll().stream().map(AdminCategoryResponse::from).toList();
    }

    @Transactional
    public AdminCategoryResponse createCategory(CategoryRequest request) {
        ServiceCategory category = ServiceCategory.builder()
                .categoryName(request.getCategoryName())
                .description(request.getDescription())
                .isActive(request.getIsActive() == null ? true : request.getIsActive())
                .build();
        return AdminCategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public AdminCategoryResponse updateCategory(Long id, CategoryRequest request) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        category.setCategoryName(request.getCategoryName());
        category.setDescription(request.getDescription());
        if (request.getIsActive() != null) category.setIsActive(request.getIsActive());
        return AdminCategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id) {
        ServiceCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        // Soft delete: keep the row (services still reference it) but hide it.
        category.setIsActive(false);
        categoryRepository.save(category);
    }

    // ---------- Catalog: services ----------

    public List<AdminServiceResponse> listServices() {
        return serviceRepository.findAll().stream().map(AdminServiceResponse::from).toList();
    }

    @Transactional
    public AdminServiceResponse createService(ServiceRequest request) {
        ServiceCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        ElectricalService service = ElectricalService.builder()
                .category(category)
                .serviceName(request.getServiceName())
                .description(request.getDescription())
                .basePrice(request.getBasePrice())
                .durationMinutes(request.getDurationMinutes())
                .isActive(request.getIsActive() == null ? true : request.getIsActive())
                .build();
        return AdminServiceResponse.from(serviceRepository.save(service));
    }

    @Transactional
    public AdminServiceResponse updateService(Long id, ServiceRequest request) {
        ElectricalService service = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        ServiceCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        service.setCategory(category);
        service.setServiceName(request.getServiceName());
        service.setDescription(request.getDescription());
        service.setBasePrice(request.getBasePrice());
        service.setDurationMinutes(request.getDurationMinutes());
        if (request.getIsActive() != null) service.setIsActive(request.getIsActive());
        return AdminServiceResponse.from(serviceRepository.save(service));
    }

    @Transactional
    public void deleteService(Long id) {
        ElectricalService service = serviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        // Soft delete: existing bookings still reference it, so we just hide it.
        service.setIsActive(false);
        serviceRepository.save(service);
    }

    // ---------- Bookings ----------

    public Page<BookingResponse> listBookings(BookingStatus status, Pageable pageable) {
        Page<com.electricianapp.backend.entity.Booking> bookings = status != null
                ? bookingRepository.findByStatus(status, pageable)
                : bookingRepository.findAll(pageable);
        return bookings.map(BookingResponse::from);
    }

    // ---------- Payments ----------

    public Page<AdminPaymentResponse> listPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable).map(AdminPaymentResponse::from);
    }

    @Transactional
    public AdminPaymentResponse refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        if (payment.getPaymentStatus() != PaymentStatus.SUCCESS) {
            throw new BadRequestException("Only a successful payment can be refunded");
        }
        payment.setPaymentStatus(PaymentStatus.REFUNDED);
        return AdminPaymentResponse.from(paymentRepository.save(payment));
    }

    // ---------- Reviews (moderation) ----------

    public Page<ReviewResponse> listReviews(Pageable pageable) {
        return reviewRepository.findAll(pageable).map(ReviewResponse::from);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new ResourceNotFoundException("Review not found");
        }
        reviewRepository.deleteById(reviewId);
    }

    // ---------- Analytics ----------

    public AnalyticsResponse analytics() {
        // Bookings per day for the last 14 days (creation date), zeros included
        // so the chart has a continuous axis.
        LocalDate today = LocalDate.now();
        Map<LocalDate, Long> perDay = new LinkedHashMap<>();
        for (int i = 13; i >= 0; i--) {
            perDay.put(today.minusDays(i), 0L);
        }
        // Counted in the database — only the 14 days we actually chart come back,
        // instead of dragging every booking row into memory.
        for (Object[] row : bookingRepository.countCreatedPerDaySince(today.minusDays(13).atStartOfDay())) {
            LocalDate d = toLocalDate(row[0]);
            if (d != null) perDay.computeIfPresent(d, (k, v) -> v + ((Number) row[1]).longValue());
        }
        List<AnalyticsResponse.DayCount> byDay = new ArrayList<>();
        perDay.forEach((date, count) -> byDay.add(
                AnalyticsResponse.DayCount.builder().date(date.toString()).count(count).build()));

        // Revenue per month, also grouped in the database.
        List<AnalyticsResponse.MonthAmount> byMonth = new ArrayList<>();
        for (Object[] row : paymentRepository.findRevenueByMonth()) {
            YearMonth month = YearMonth.of(((Number) row[0]).intValue(), ((Number) row[1]).intValue());
            byMonth.add(AnalyticsResponse.MonthAmount.builder()
                    .month(month.toString())
                    .amount((BigDecimal) row[2])
                    .build());
        }

        return AnalyticsResponse.builder()
                .bookingsByDay(byDay)
                .revenueByMonth(byMonth)
                .build();
    }

    /**
     * `cast(... as date)` comes back as java.sql.Date on some JDBC drivers and
     * LocalDate on others, so normalise both.
     */
    private LocalDate toLocalDate(Object value) {
        if (value instanceof LocalDate d) return d;
        if (value instanceof java.sql.Date d) return d.toLocalDate();
        if (value instanceof java.util.Date d) {
            return d.toInstant().atZone(java.time.ZoneId.systemDefault()).toLocalDate();
        }
        return null;
    }

    // ---------- Dashboard ----------

    public DashboardResponse dashboard() {
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (BookingStatus status : BookingStatus.values()) {
            byStatus.put(status.name(), bookingRepository.countByStatus(status));
        }

        BigDecimal revenue = paymentRepository.findAll().stream()
                .filter(p -> p.getPaymentStatus() == PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardResponse.builder()
                .totalCustomers(userRepository.countByRole(Role.CUSTOMER))
                .totalElectricians(userRepository.countByRole(Role.ELECTRICIAN))
                .pendingApprovals(electricianRepository.findByIsApproved(false).size())
                .totalBookings(bookingRepository.count())
                .bookingsByStatus(byStatus)
                .totalPayments(paymentRepository.count())
                .totalRevenue(revenue)
                .build();
    }
}
