package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.electrician.AddElectricianServiceRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileResponse;
import com.electricianapp.backend.entity.Electrician;
import com.electricianapp.backend.entity.ElectricianService;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.ElectricalServiceRepository;
import com.electricianapp.backend.repository.ElectricianRepository;
import com.electricianapp.backend.repository.ElectricianServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ElectricianProfileService {

    private final ElectricianRepository electricianRepository;
    private final ElectricalServiceRepository electricalServiceRepository;
    private final ElectricianServiceRepository electricianServiceRepository;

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

    public List<ElectricianProfileResponse> listApproved() {
        return electricianRepository.findByIsApproved(true).stream()
                .map(ElectricianProfileResponse::from)
                .toList();
    }

    public void addServiceOffered(Long userId, AddElectricianServiceRequest request) {
        Electrician electrician = electricianForUser(userId);
        var service = electricalServiceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        ElectricianService link = ElectricianService.builder()
                .electrician(electrician)
                .service(service)
                .price(request.getPrice())
                .isActive(true)
                .build();
        electricianServiceRepository.save(link);
    }

    private Electrician electricianForUser(Long userId) {
        return electricianRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Electrician profile not found"));
    }
}
