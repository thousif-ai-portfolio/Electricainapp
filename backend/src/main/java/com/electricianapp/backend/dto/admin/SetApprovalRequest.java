package com.electricianapp.backend.dto.admin;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SetApprovalRequest {
    @NotNull
    private Boolean approved;
}
