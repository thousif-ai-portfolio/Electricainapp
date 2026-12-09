package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    Optional<Review> findByBookingId(Long bookingId);
    List<Review> findByElectricianId(Long electricianId);

    @Query("select avg(r.rating) from Review r where r.electrician.id = :electricianId")
    Double findAverageRatingByElectricianId(Long electricianId);

    /**
     * Average rating + review count for EVERY electrician in one query.
     * Rows are [electricianId, avgRating, reviewCount] — used by the public
     * listing so it doesn't run a query per card.
     */
    @Query("select r.electrician.id, avg(r.rating), count(r) from Review r group by r.electrician.id")
    List<Object[]> findRatingSummaries();

    /** How many reviews gave each star value: rows of [rating, count]. */
    @Query("select r.rating, count(r) from Review r where r.electrician.id = :electricianId group by r.rating")
    List<Object[]> findRatingBreakdown(Long electricianId);
}
