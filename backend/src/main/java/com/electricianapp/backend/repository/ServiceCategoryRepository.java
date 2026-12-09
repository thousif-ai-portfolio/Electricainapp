package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, Long> {
    List<ServiceCategory> findByIsActive(Boolean isActive);
    Optional<ServiceCategory> findByCategoryNameIgnoreCase(String categoryName);
}
