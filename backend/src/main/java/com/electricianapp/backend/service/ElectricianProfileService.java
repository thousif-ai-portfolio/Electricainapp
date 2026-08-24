package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.electrician.AddElectricianServiceRequest;
import com.electricianapp.backend.dto.electrician.AvailabilitySlotDto;
import com.electricianapp.backend.dto.electrician.ElectricianDetailResponse;
import com.electricianapp.backend.dto.review.ReviewResponse;
import com.electricianapp.backend.dto.electrician.EarningsResponse;
import com.electricianapp.backend.dto.electrician.SetAvailabilityRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileResponse;
import com.electricianapp.backend.dto.electrician.MyServiceResponse;
import com.electricianapp.backend.dto.electrician.UpdateElectricianServiceRequest;
import com.electricianapp.backend.entity.Electrician;
import com.electricianapp.backend.entity.ElectricianAvailability;
import com.electricianapp.backend.entity.ElectricianService;
import com.electricianapp.backend.entity.Payment;
import com.electricianapp.backend.entity.Review;
import com.electricianapp.backend.entity.enums.BookingStatus;
import com.electricianapp.backend.entity.enums.PaymentStatus;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.BookingRepository;
import com.electricianapp.backend.repository.ElectricalServiceRepository;
import com.electricianapp.backend.repository.ElectricianAvailabilityRepository;
import com.electricianapp.backend.repository.ElectricianRepository;
import com.electricianapp.backend.repository.ElectricianServiceRepository;
import com.electricianapp.backend.repository.PaymentRepository;
import com.electricianapp.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ElectricianProfileService {

    private final ElectricianRepository electricianRepository;
    private final ElectricalServiceRepository electricalServiceRepository;
    private final ElectricianServiceRepository electricianServiceRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final ElectricianAvailabilityRepository availabilityRepository;
    private final BookingRepository bookingRepository;

    public ElectricianProfileResponse getMyProfile(Long userId) {
        return ElectricianProfileResponse.from(electricianForUser(userId));
    }

    public ElectricianProfileResponse updateMyProfile(Long userId, ElectricianProfileRequest request) {
        Electrician electrician = electricianForUser(userId);
        electrician.setExperienceYears(request.getExperienceYears());
        electrician.setAbout(request.getAbout());
        electrician.setProfileImage(request.getProfileImage());
        return ElectricianProfileResponse.from(electricianRepository.save(electrician));
    }

    /**
     * Approved electricians, each with their average rating, optionally filtered
     * by a service they offer and/or a minimum rating.
     */
    public List<ElectricianProfileResponse> listApproved(Long serviceId, Double minRating) {
        List<Electrician> approved = electricianRepository.findByIsApproved(true);
        if (approved.isEmpty()) return List.of();

        // Ratings for everyone in one query rather than one per card.
        Map<Long, double[]> ratings = new HashMap<>();
        for (Object[] row : reviewRepository.findRatingSummaries()) {
            ratings.put((Long) row[0],
                    new double[] { ((Number) row[1]).doubleValue(), ((Number) row[2]).doubleValue() });
        }

        // Service links for everyone in one query — needed both to filter by
        // service and to surface that electrician's own price for it.
        Map<Long, List<ElectricianService>> linksByElectrician = electricianServiceRepository
                .findByElectricianIdIn(approved.stream().map(Electrician::getId).toList())
                .stream()
                .collect(Collectors.groupingBy(link -> link.getElectrician().getId()));

        return approved.stream()
                .map(e -> {
                    List<ElectricianService> links =
                            linksByElectrician.getOrDefault(e.getId(), List.of());
                    BigDecimal price = serviceId == null ? null : links.stream()
                            .filter(link -> Boolean.TRUE.equals(link.getIsActive())
                                    && link.getService().getId().equals(serviceId))
                            .findFirst()
                            .map(ElectricianService::getPrice)
                            .orElse(null);
                    if (serviceId != null && price == null) return null; // doesn't offer it

                    double[] summary = ratings.get(e.getId());
                    return ElectricianProfileResponse.from(e,
                            summary != null ? summary[0] : 0.0,
                            summary != null ? (long) summary[1] : 0L,
                            price);
                })
                .filter(Objects::nonNull)
                .filter(r -> minRating == null || r.getAverageRating() >= minRating)
                .toList();
    }

    /** The public profile page: listing fields + services + hours + reviews. */
    public ElectricianDetailResponse getPublicDetail(Long electricianId) {
        Electrician electrician = electricianRepository.findById(electricianId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician not found"));
        if (!Boolean.TRUE.equals(electrician.getIsApproved())) {
            throw new ResourceNotFoundException("Electrician not found");
        }

        List<Review> reviews = reviewRepository.findByElectricianId(electricianId);
        double average = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);

        // Always all five keys so the UI can render a full histogram.
        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (int star = 5; star >= 1; star--) breakdown.put(String.valueOf(star), 0L);
        for (Object[] row : reviewRepository.findRatingBreakdown(electricianId)) {
            breakdown.put(String.valueOf(((Number) row[0]).intValue()), ((Number) row[1]).longValue());
        }

        return ElectricianDetailResponse.builder()
                .profile(ElectricianProfileResponse.from(
                        electrician, average, (long) reviews.size(), null))
                .services(electricianServiceRepository.findByElectricianId(electricianId).stream()
                        .filter(link -> Boolean.TRUE.equals(link.getIsActive()))
                        .map(MyServiceResponse::from)
                        .toList())
                .availability(getAvailability(electricianId))
                .reviews(reviews.stream()
                        .sorted(Comparator.comparing(Review::getCreatedAt).reversed())
                        .map(ReviewResponse::from)
                        .toList())
                .ratingBreakdown(breakdown)
                .completedJobs(bookingRepository
                        .countByElectricianIdAndStatus(electricianId, BookingStatus.COMPLETED))
                .build();
    }

    /** Earnings summary from successful payments on this electrician's bookings. */
    public EarningsResponse earnings(Long userId) {
        Electrician electrician = electricianForUser(userId);
        List<Payment> payments = paymentRepository
                .findByBookingElectricianIdAndPaymentStatus(electrician.getId(), PaymentStatus.SUCCESS);

        BigDecimal total = payments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Group by month (LinkedHashMap keeps chronological order after sorting).
        Map<YearMonth, List<Payment>> byMonth = new LinkedHashMap<>();
        payments.stream()
                .sorted(Comparator.comparing(Payment::getPaidAt))
                .forEach(p -> byMonth
                        .computeIfAbsent(YearMonth.from(p.getPaidAt()), k -> new java.util.ArrayList<>())
                        .add(p));

        List<EarningsResponse.MonthEarnings> months = byMonth.entrySet().stream()
                .map(entry -> EarningsResponse.MonthEarnings.builder()
                        .month(entry.getKey().toString())
                        .amount(entry.getValue().stream()
                                .map(Payment::getAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add))
                        .jobs(entry.getValue().size())
                        .build())
                .toList();

        List<EarningsResponse.JobEarning> jobs = payments.stream()
                .sorted(Comparator.comparing(Payment::getPaidAt).reversed())
                .map(p -> EarningsResponse.JobEarning.builder()
                        .bookingId(p.getBooking().getId())
                        .serviceName(p.getBooking().getService().getServiceName())
                        .customerName(p.getBooking().getCustomer().getUser().getName())
                        .amount(p.getAmount())
                        .paidAt(p.getPaidAt())
                        .build())
                .toList();

        return EarningsResponse.builder()
                .totalEarned(total)
                .totalJobs(payments.size())
                .byMonth(months)
                .jobs(jobs)
                .build();
    }

    public void addServiceOffered(Long userId, AddElectricianServiceRequest request) {
        Electrician electrician = electricianForUser(userId);
        var service = electricalServiceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        boolean alreadyOffered = electricianServiceRepository.findByElectricianId(electrician.getId()).stream()
                .anyMatch(link -> link.getService().getId().equals(service.getId()));
        if (alreadyOffered) {
            throw new BadRequestException("You already offer this service — edit its price instead");
        }

        ElectricianService link = ElectricianService.builder()
                .electrician(electrician)
                .service(service)
                .price(request.getPrice())
                .isActive(true)
                .build();
        electricianServiceRepository.save(link);
    }

    public List<MyServiceResponse> listMyServices(Long userId) {
        Electrician electrician = electricianForUser(userId);
        return electricianServiceRepository.findByElectricianId(electrician.getId()).stream()
                .map(MyServiceResponse::from)
                .toList();
    }

    public MyServiceResponse updateServiceOffered(Long userId, Long linkId, UpdateElectricianServiceRequest request) {
        ElectricianService link = myLink(userId, linkId);
        link.setPrice(request.getPrice());
        return MyServiceResponse.from(electricianServiceRepository.save(link));
    }

    public void removeServiceOffered(Long userId, Long linkId) {
        electricianServiceRepository.delete(myLink(userId, linkId));
    }

    // ---------- Availability (weekly working hours) ----------

    /** Public: an electrician's weekly hours (empty list = always available). */
    public List<AvailabilitySlotDto> getAvailability(Long electricianId) {
        return availabilityRepository.findByElectricianIdOrderByDayOfWeekAscStartTimeAsc(electricianId)
                .stream().map(AvailabilitySlotDto::from).toList();
    }

    public List<AvailabilitySlotDto> getMyAvailability(Long userId) {
        return getAvailability(electricianForUser(userId).getId());
    }

    /** Replace the whole weekly schedule in one go. */
    @Transactional
    public List<AvailabilitySlotDto> setMyAvailability(Long userId, SetAvailabilityRequest request) {
        Electrician electrician = electricianForUser(userId);

        for (AvailabilitySlotDto slot : request.getSlots()) {
            if (!slot.getEndTime().isAfter(slot.getStartTime())) {
                throw new BadRequestException("End time must be after start time ("
                        + slot.getDayOfWeek() + ")");
            }
        }

        availabilityRepository.deleteByElectricianId(electrician.getId());
        request.getSlots().forEach(slot -> availabilityRepository.save(
                ElectricianAvailability.builder()
                        .electrician(electrician)
                        .dayOfWeek(slot.getDayOfWeek())
                        .startTime(slot.getStartTime())
                        .endTime(slot.getEndTime())
                        .build()));

        return getAvailability(electrician.getId());
    }

    /** Load one of MY service rows — refuses rows belonging to other electricians. */
    private ElectricianService myLink(Long userId, Long linkId) {
        Electrician electrician = electricianForUser(userId);
        ElectricianService link = electricianServiceRepository.findById(linkId)
                .orElseThrow(() -> new ResourceNotFoundException("Service entry not found"));
        if (!link.getElectrician().getId().equals(electrician.getId())) {
            throw new BadRequestException("This service entry does not belong to you");
        }
        return link;
    }

    private Electrician electricianForUser(Long userId) {
        return electricianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician profile not found"));
    }
}
