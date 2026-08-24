package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.auth.UserProfileResponse;
import com.electricianapp.backend.dto.user.ChangePasswordRequest;
import com.electricianapp.backend.dto.user.UpdateProfileRequest;
import com.electricianapp.backend.entity.User;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.exception.ResourceNotFoundException;
import com.electricianapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findUser(userId);

        String newPhone = request.getPhone().trim();
        // Phone is unique — only complain if it's someone ELSE's number.
        if (!newPhone.equals(user.getPhone()) && userRepository.existsByPhone(newPhone)) {
            throw new BadRequestException("This phone number is already in use");
        }

        user.setName(request.getName().trim());
        user.setPhone(newPhone);
        return UserProfileResponse.from(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        User user = findUser(userId);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
