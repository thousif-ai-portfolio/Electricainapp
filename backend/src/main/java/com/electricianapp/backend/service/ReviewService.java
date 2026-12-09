package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.review.CreateReviewRequest;
import com.electricianapp.backend.dto.review.ReviewResponse;
import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.Customer;
import com.electricianapp.backend.entity.Review;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.BookingRepository;
import com.electricianapp.backend.repository.CustomerRepository;
import com.electricianapp.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;

    @Transactional
    public ReviewResponse addReview(Long userId, CreateReviewRequest request) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found"));

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new BadRequestException("This booking does not belong to you");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("You can only review a completed booking");
        }
        if (reviewRepository.findByBookingId(booking.getId()).isPresent()) {
            throw new BadRequestException("This booking has already been reviewed");
        }

        Review review = Review.builder()
                .booking(booking)
                .customer(customer)
                .electrician(booking.getElectrician())
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        return ReviewResponse.from(reviewRepository.save(review));
    }

    public List<ReviewResponse> listForElectrician(Long electricianId) {
        return reviewRepository.findByElectricianId(electricianId).stream()
                .map(ReviewResponse::from)
                .toList();
    }

    public Double averageRating(Long electricianId) {
        Double avg = reviewRepository.findAverageRatingByElectricianId(electricianId);
        return avg != null ? avg : 0.0;
    }
}
