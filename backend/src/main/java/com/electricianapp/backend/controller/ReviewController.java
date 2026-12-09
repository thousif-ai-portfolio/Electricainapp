package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.review.CreateReviewRequest;
import com.electricianapp.backend.dto.review.ReviewResponse;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final CurrentUser currentUser;

    @PostMapping("/api/reviews")
    public ReviewResponse addReview(@Valid @RequestBody CreateReviewRequest request) {
        return reviewService.addReview(currentUser.userId(), request);
    }

    @GetMapping("/api/electricians/{electricianId}/reviews")
    public List<ReviewResponse> listForElectrician(@PathVariable Long electricianId) {
        return reviewService.listForElectrician(electricianId);
    }

    @GetMapping("/api/electricians/{electricianId}/rating")
    public Map<String, Double> averageRating(@PathVariable Long electricianId) {
        return Map.of("averageRating", reviewService.averageRating(electricianId));
    }
}
