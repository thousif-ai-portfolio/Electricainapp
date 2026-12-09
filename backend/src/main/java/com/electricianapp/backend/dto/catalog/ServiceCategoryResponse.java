package com.electricianapp.backend.dto.catalog;

import com.electricianapp.backend.entity.ServiceCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class ServiceCategoryResponse {
    private Long id;
    private String categoryName;
    private String description;

    public static ServiceCategoryResponse from(ServiceCategory c) {
        return ServiceCategoryResponse.builder()
                .id(c.getId())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .build();
    }
}
