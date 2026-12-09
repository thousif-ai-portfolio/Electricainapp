package com.electricianapp.backend.dto.admin;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryRequest {
    @NotBlank
    private String categoryName;

    private String description;

    private Boolean isActive; // null on create -> defaults to true
}
