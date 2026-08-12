package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.auth.UserProfileResponse;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.UserRepository;
import com.electricianapp.backend.security.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    /** The logged-in user's own profile — used to pre-fill contact details. */
    @GetMapping("/api/users/me")
    public UserProfileResponse me() {
        return userRepository.findById(currentUser.userId())
                .map(UserProfileResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
