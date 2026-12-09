package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.electrician.AddElectricianServiceRequest;
import com.electricianapp.backend.dto.electrician.AvailabilitySlotDto;
import com.electricianapp.backend.dto.electrician.ElectricianDetailResponse;
import com.electricianapp.backend.dto.electrician.EarningsResponse;
import com.electricianapp.backend.dto.electrician.SetAvailabilityRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileRequest;
import com.electricianapp.backend.dto.electrician.ElectricianProfileResponse;
import com.electricianapp.backend.dto.electrician.MyServiceResponse;
import com.electricianapp.backend.dto.electrician.UpdateElectricianServiceRequest;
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
    public List<ElectricianProfileResponse> listApproved(
            @RequestParam(required = false) Long serviceId,
            @RequestParam(required = false) Double minRating) {
        return electricianProfileService.listApproved(serviceId, minRating);
    }

    @GetMapping("/api/electricians/me/earnings")
    public EarningsResponse myEarnings() {
        return electricianProfileService.earnings(currentUser.userId());
    }

    // ---------- Availability ----------

    /** Public: the full profile page for one approved electrician. */
    @GetMapping("/api/electricians/{id}")
    public ElectricianDetailResponse publicDetail(@PathVariable Long id) {
        return electricianProfileService.getPublicDetail(id);
    }

    /** Public: a specific electrician's weekly working hours. */
    @GetMapping("/api/electricians/{id}/availability")
    public List<AvailabilitySlotDto> availability(@PathVariable Long id) {
        return electricianProfileService.getAvailability(id);
    }

    @GetMapping("/api/electricians/me/availability")
    public List<AvailabilitySlotDto> myAvailability() {
        return electricianProfileService.getMyAvailability(currentUser.userId());
    }

    @PutMapping("/api/electricians/me/availability")
    public List<AvailabilitySlotDto> setMyAvailability(@Valid @RequestBody SetAvailabilityRequest request) {
        return electricianProfileService.setMyAvailability(currentUser.userId(), request);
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

    @GetMapping("/api/electricians/me/services")
    public List<MyServiceResponse> myServices() {
        return electricianProfileService.listMyServices(currentUser.userId());
    }

    @PutMapping("/api/electricians/me/services/{id}")
    public MyServiceResponse updateServiceOffered(@PathVariable Long id,
                                                  @Valid @RequestBody UpdateElectricianServiceRequest request) {
        return electricianProfileService.updateServiceOffered(currentUser.userId(), id, request);
    }

    @DeleteMapping("/api/electricians/me/services/{id}")
    public ResponseEntity<Void> removeServiceOffered(@PathVariable Long id) {
        electricianProfileService.removeServiceOffered(currentUser.userId(), id);
        return ResponseEntity.noContent().build();
    }
}
