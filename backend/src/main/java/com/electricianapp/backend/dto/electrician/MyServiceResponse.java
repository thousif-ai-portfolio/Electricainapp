package com.electricianapp.backend.dto.electrician;

import com.electricianapp.backend.entity.ElectricianService;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

/** One row of an electrician's own service list. */
@Getter
@Builder
@AllArgsConstructor
public class MyServiceResponse {
    private Long id;            // electrician_services row id
    private Long serviceId;
    private String serviceName;
    private String categoryName;
    private BigDecimal basePrice;  // catalog price, for comparison
    private BigDecimal price;      // this electrician's own price
    private Boolean isActive;

    public static MyServiceResponse from(ElectricianService link) {
        return MyServiceResponse.builder()
                .id(link.getId())
                .serviceId(link.getService().getId())
                .serviceName(link.getService().getServiceName())
                .categoryName(link.getService().getCategory().getCategoryName())
                .basePrice(link.getService().getBasePrice())
                .price(link.getPrice())
                .isActive(link.getIsActive())
                .build();
    }
}
