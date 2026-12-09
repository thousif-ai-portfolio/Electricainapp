package com.electricianapp.backend.repository;

import com.electricianapp.backend.entity.Electrician;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ElectricianRepository extends JpaRepository<Electrician, Long> {
    Optional<Electrician> findByUserId(Long userId);
    List<Electrician> findByIsApproved(Boolean isApproved);
}
