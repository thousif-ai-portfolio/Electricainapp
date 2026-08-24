package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByBookingId(Long bookingId);
    List<Payment> findByBookingElectricianIdAndPaymentStatus(Long electricianId, PaymentStatus status);

    /** All payments for a batch of bookings — avoids one query per booking row. */
    List<Payment> findByBookingIdIn(Collection<Long> bookingIds);

    /**
     * Revenue grouped by month, computed in the database.
     * Rows are [year, month, total] over successful payments only.
     */
    @Query("select year(p.paidAt), month(p.paidAt), sum(p.amount) from Payment p "
            + "where p.paymentStatus = com.electricianapp.backend.entity.enums.PaymentStatus.SUCCESS "
            + "and p.paidAt is not null "
            + "group by year(p.paidAt), month(p.paidAt) "
            + "order by year(p.paidAt), month(p.paidAt)")
    List<Object[]> findRevenueByMonth();
}
