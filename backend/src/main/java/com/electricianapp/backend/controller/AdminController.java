package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.admin.*;
import com.electricianapp.backend.dto.booking.BookingResponse;
import com.electricianapp.backend.dto.review.ReviewResponse;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * All endpoints here are locked to the ADMIN role by SecurityConfig
 * (requestMatchers("/api/admin/**").hasRole("ADMIN")).
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    /** Newest-first pagination shared by the list endpoints below. */
    private Pageable pageOf(int page, int size) {
        // Clamp both bounds — PageRequest.of throws on a negative page or size < 1,
        // which would surface as a 500 rather than a validation error.
        return PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)),
                Sort.by("id").descending());
    }

    // ---------- Users ----------

    @GetMapping("/users")
    public Page<AdminUserResponse> listUsers(@RequestParam(required = false) Role role,
                                             @RequestParam(defaultValue = "0") int page,
                                             @RequestParam(defaultValue = "10") int size) {
        return adminService.listUsers(role, pageOf(page, size));
    }

    @PatchMapping("/users/{id}/status")
    public AdminUserResponse setUserStatus(@PathVariable Long id, @Valid @RequestBody SetActiveRequest request) {
        return adminService.setUserActive(id, request.getActive());
    }

    // ---------- Electricians (approval) ----------

    @GetMapping("/electricians")
    public List<AdminElectricianResponse> listElectricians(@RequestParam(required = false) Boolean approved) {
        return adminService.listElectricians(approved);
    }

    @PatchMapping("/electricians/{id}/approval")
    public AdminElectricianResponse setApproval(@PathVariable Long id, @Valid @RequestBody SetApprovalRequest request) {
        return adminService.setElectricianApproval(id, request.getApproved());
    }

    // ---------- Catalog: categories ----------

    @GetMapping("/categories")
    public List<AdminCategoryResponse> listCategories() {
        return adminService.listCategories();
    }

    @PostMapping("/categories")
    public AdminCategoryResponse createCategory(@Valid @RequestBody CategoryRequest request) {
        return adminService.createCategory(request);
    }

    @PutMapping("/categories/{id}")
    public AdminCategoryResponse updateCategory(@PathVariable Long id, @Valid @RequestBody CategoryRequest request) {
        return adminService.updateCategory(id, request);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Catalog: services ----------

    @GetMapping("/services")
    public List<AdminServiceResponse> listServices() {
        return adminService.listServices();
    }

    @PostMapping("/services")
    public AdminServiceResponse createService(@Valid @RequestBody ServiceRequest request) {
        return adminService.createService(request);
    }

    @PutMapping("/services/{id}")
    public AdminServiceResponse updateService(@PathVariable Long id, @Valid @RequestBody ServiceRequest request) {
        return adminService.updateService(id, request);
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        adminService.deleteService(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Bookings ----------

    @GetMapping("/bookings")
    public Page<BookingResponse> listBookings(@RequestParam(required = false) BookingStatus status,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size) {
        return adminService.listBookings(status, pageOf(page, size));
    }

    // ---------- Payments ----------

    @GetMapping("/payments")
    public Page<AdminPaymentResponse> listPayments(@RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "10") int size) {
        return adminService.listPayments(pageOf(page, size));
    }

    @PostMapping("/payments/{id}/refund")
    public AdminPaymentResponse refundPayment(@PathVariable Long id) {
        return adminService.refundPayment(id);
    }

    // ---------- Reviews (moderation) ----------

    @GetMapping("/reviews")
    public Page<ReviewResponse> listReviews(@RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return adminService.listReviews(pageOf(page, size));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        adminService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Dashboard ----------

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return adminService.dashboard();
    }

    @GetMapping("/analytics")
    public AnalyticsResponse analytics() {
        return adminService.analytics();
    }
}
