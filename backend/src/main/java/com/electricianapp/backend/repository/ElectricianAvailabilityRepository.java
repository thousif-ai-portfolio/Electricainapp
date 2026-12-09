package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.ElectricianAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ElectricianAvailabilityRepository extends JpaRepository<ElectricianAvailability, Long> {
    List<ElectricianAvailability> findByElectricianIdOrderByDayOfWeekAscStartTimeAsc(Long electricianId);
    void deleteByElectricianId(Long electricianId);
}
