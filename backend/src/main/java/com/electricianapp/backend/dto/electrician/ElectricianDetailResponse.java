package com.electricianapp.backend.dto.electrician;

import com.electricianapp.backend.dto.review.ReviewResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.Map;

/**
 * Everything the public profile page shows for one electrician: the listing
 * fields, their priced services, weekly hours, and the full review list with a
 * star-by-star breakdown.
 */
@Getter
@Builder
@AllArgsConstructor
public class ElectricianDetailResponse {
    private ElectricianProfileResponse profile;
    private List<MyServiceResponse> services;
    private List<AvailabilitySlotDto> availability;
    private List<ReviewResponse> reviews;
    /** How many reviews gave each star value, keyed "1".."5". Always all five keys. */
    private Map<String, Long> ratingBreakdown;
    private Long completedJobs;
}
