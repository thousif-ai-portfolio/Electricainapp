package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.ElectricalService;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ElectricalServiceRepository extends JpaRepository<ElectricalService, Long> {
    List<ElectricalService> findByCategoryId(Long categoryId);
    List<ElectricalService> findByIsActive(Boolean isActive);
    boolean existsByServiceNameIgnoreCase(String serviceName);
}
