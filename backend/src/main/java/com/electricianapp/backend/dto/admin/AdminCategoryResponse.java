package com.electricianapp.backend.dto.admin;

import com.electricianapp.backend.entity.ServiceCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class AdminCategoryResponse {
    private Long id;
    private String categoryName;
    private String description;
    private Boolean isActive;

    public static AdminCategoryResponse from(ServiceCategory c) {
        return AdminCategoryResponse.builder()
                .id(c.getId())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .isActive(c.getIsActive())
                .build();
    }
}
