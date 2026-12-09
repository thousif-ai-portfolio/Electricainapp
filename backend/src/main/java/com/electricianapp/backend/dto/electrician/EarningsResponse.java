package com.electricianapp.backend.dto.electrician;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
@AllArgsConstructor
public class EarningsResponse {
    private BigDecimal totalEarned;
    private long totalJobs;
    private List<MonthEarnings> byMonth;   // oldest -> newest
    private List<JobEarning> jobs;         // newest first

    @Getter
    @Builder
    @AllArgsConstructor
    public static class MonthEarnings {
        private String month;       // e.g. "2026-08"
        private BigDecimal amount;
        private long jobs;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class JobEarning {
        private Long bookingId;
        private String serviceName;
        private String customerName;
        private BigDecimal amount;
        private LocalDateTime paidAt;
    }
}
