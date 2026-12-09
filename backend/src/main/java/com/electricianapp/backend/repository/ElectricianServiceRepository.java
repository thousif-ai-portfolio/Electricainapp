package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.ElectricianService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ElectricianServiceRepository extends JpaRepository<ElectricianService, Long> {

    /** Service links for a batch of electricians — one query for a whole listing page. */
    List<ElectricianService> findByElectricianIdIn(Collection<Long> electricianIds);
    List<ElectricianService> findByElectricianId(Long electricianId);
    List<ElectricianService> findByServiceId(Long serviceId);
}
