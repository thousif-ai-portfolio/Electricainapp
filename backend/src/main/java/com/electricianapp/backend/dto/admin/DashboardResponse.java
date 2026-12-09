package com.electricianapp.backend.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.Map;

@Getter
@Builder
@AllArgsConstructor
public class DashboardResponse {
    private long totalCustomers;
    private long totalElectricians;
    private long pendingApprovals;
    private long totalBookings;
    private Map<String, Long> bookingsByStatus; // e.g. {"PENDING": 3, "COMPLETED": 5}
    private long totalPayments;
    private BigDecimal totalRevenue;             // sum of SUCCESS payments
}
