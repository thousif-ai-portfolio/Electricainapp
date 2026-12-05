package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerId(Long customerId);
    List<Booking> findByElectricianId(Long electricianId);
    List<Booking> findByElectricianIdAndStatus(Long electricianId, BookingStatus status);
    List<Booking> findByElectricianIdAndStatusInAndBookingDateBetween(
            Long electricianId, Collection<BookingStatus> statuses, LocalDateTime from, LocalDateTime to);
    List<Booking> findByStatus(BookingStatus status);
    Page<Booking> findByStatus(BookingStatus status, Pageable pageable);
    long countByStatus(BookingStatus status);
    long countByElectricianIdAndStatus(Long electricianId, BookingStatus status);

    /**
     * Bookings created per day since a cut-off, counted in the database.
     * Rows are [date, count] — only days that actually had bookings.
     */
    @Query("select cast(b.createdAt as date), count(b) from Booking b "
            + "where b.createdAt >= :since group by cast(b.createdAt as date)")
    List<Object[]> countCreatedPerDaySince(LocalDateTime since);
}
