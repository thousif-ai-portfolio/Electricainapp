package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.catalog.ElectricalServiceResponse;
import com.electricianapp.backend.dto.catalog.ServiceCategoryResponse;
import com.electricianapp.backend.repository.ElectricalServiceRepository;
import com.electricianapp.backend.repository.ServiceCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final ServiceCategoryRepository serviceCategoryRepository;
    private final ElectricalServiceRepository electricalServiceRepository;

    public List<ServiceCategoryResponse> listCategories() {
        return serviceCategoryRepository.findByIsActive(true).stream()
                .map(ServiceCategoryResponse::from)
                .toList();
    }

    public List<ElectricalServiceResponse> listServices() {
        return electricalServiceRepository.findByIsActive(true).stream()
                .map(ElectricalServiceResponse::from)
                .toList();
    }

    public List<ElectricalServiceResponse> listServicesByCategory(Long categoryId) {
        return electricalServiceRepository.findByCategoryId(categoryId).stream()
                .filter(s -> Boolean.TRUE.equals(s.getIsActive()))
                .map(ElectricalServiceResponse::from)
                .toList();
    }
}
