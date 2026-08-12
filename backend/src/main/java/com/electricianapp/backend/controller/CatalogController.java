package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.catalog.ElectricalServiceResponse;
import com.electricianapp.backend.dto.catalog.ServiceCategoryResponse;
import com.electricianapp.backend.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping("/api/service-categories")
    public List<ServiceCategoryResponse> listCategories() {
        return catalogService.listCategories();
    }

    @GetMapping("/api/services")
    public List<ElectricalServiceResponse> listServices(@RequestParam(required = false) Long categoryId) {
        return categoryId != null ? catalogService.listServicesByCategory(categoryId) : catalogService.listServices();
    }
}
