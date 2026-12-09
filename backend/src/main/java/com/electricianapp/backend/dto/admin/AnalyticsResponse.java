package com.electricianapp.backend.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
@AllArgsConstructor
public class AnalyticsResponse {
    private List<DayCount> bookingsByDay;     // last 14 days, zeros included
    private List<MonthAmount> revenueByMonth; // months that had successful payments

    @Getter
    @Builder
    @AllArgsConstructor
    public static class DayCount {
        private String date;   // "2026-08-12"
        private long count;
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class MonthAmount {
        private String month;  // "2026-08"
        private BigDecimal amount;
    }
}
