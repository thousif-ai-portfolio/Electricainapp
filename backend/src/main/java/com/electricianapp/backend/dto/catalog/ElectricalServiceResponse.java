package com.electricianapp.backend.dto.catalog;

import com.electricianapp.backend.entity.ElectricalService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@AllArgsConstructor
public class ElectricalServiceResponse {
    private Long id;
    private Long categoryId;
    private String categoryName;
    private String serviceName;
    private String description;
    private BigDecimal basePrice;
    private Integer durationMinutes;

    public static ElectricalServiceResponse from(ElectricalService s) {
        return ElectricalServiceResponse.builder()
                .id(s.getId())
                .categoryId(s.getCategory().getId())
                .categoryName(s.getCategory().getCategoryName())
                .serviceName(s.getServiceName())
                .description(s.getDescription())
                .basePrice(s.getBasePrice())
                .durationMinutes(s.getDurationMinutes())
                .build();
    }
}
