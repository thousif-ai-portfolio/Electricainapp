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
}
