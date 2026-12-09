package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.auth.UserProfileResponse;
import com.electricianapp.backend.dto.user.ChangePasswordRequest;
import com.electricianapp.backend.dto.user.UpdateProfileRequest;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.UserRepository;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final UserService userService;
    private final CurrentUser currentUser;

    /** The logged-in user's own profile — used to pre-fill contact details. */
    @GetMapping("/api/users/me")
    public UserProfileResponse me() {
        return userRepository.findById(currentUser.userId())
                .map(UserProfileResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    /** Update name/phone of the logged-in user. */
    @PutMapping("/api/users/me")
    public UserProfileResponse updateMe(@Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(currentUser.userId(), request);
    }

    /** Change password while logged in (requires the current password). */
    @PostMapping("/api/users/me/change-password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(currentUser.userId(), request);
        return Map.of("message", "Password changed");
    }
}
