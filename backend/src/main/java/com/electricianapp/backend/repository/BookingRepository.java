package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.Booking;
import com.electricianapp.backend.entity.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByCustomerId(Long customerId);
    List<Booking> findByElectricianId(Long electricianId);
    List<Booking> findByElectricianIdAndStatus(Long electricianId, BookingStatus status);
    List<Booking> findByStatus(BookingStatus status);
}
