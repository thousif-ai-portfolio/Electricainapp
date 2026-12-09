package com.electricianapp.backend.dto.admin;

import com.electricianapp.backend.entity.ElectricalService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@AllArgsConstructor
public class AdminServiceResponse {
    private Long id;
    private Long categoryId;
    private String categoryName;
    private String serviceName;
    private String description;
    private BigDecimal basePrice;
    private Integer durationMinutes;
    private Boolean isActive;

    public static AdminServiceResponse from(ElectricalService s) {
        return AdminServiceResponse.builder()
                .id(s.getId())
                .categoryId(s.getCategory().getId())
                .categoryName(s.getCategory().getCategoryName())
                .serviceName(s.getServiceName())
                .description(s.getDescription())
                .basePrice(s.getBasePrice())
                .durationMinutes(s.getDurationMinutes())
                .isActive(s.getIsActive())
                .build();
    }
}
