package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.electrician.AddElectricianServiceRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileResponse;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.ElectricianProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ElectricianController {

    private final ElectricianProfileService electricianProfileService;
    private final CurrentUser currentUser;

    @GetMapping("/api/electricians")
    public List<ElectricianProfileResponse> listApproved() {
        return electricianProfileService.listApproved();
    }

    @GetMapping("/api/electricians/me")
    public ElectricianProfileResponse myProfile() {
        return electricianProfileService.getMyProfile(currentUser.userId());
    }

    @PutMapping("/api/electricians/me")
    public ElectricianProfileResponse updateMyProfile(@RequestBody ElectricianProfileRequest request) {
        return electricianProfileService.updateMyProfile(currentUser.userId(), request);
    }

    @PostMapping("/api/electricians/me/services")
    public ResponseEntity<Void> addServiceOffered(@Valid @RequestBody AddElectricianServiceRequest request) {
        electricianProfileService.addServiceOffered(currentUser.userId(), request);
        return ResponseEntity.ok().build();
    }
}
