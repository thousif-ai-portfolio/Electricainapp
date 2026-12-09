package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.auth.AuthResponse;
import com.electricianapp.backend.dto.auth.ForgotPasswordRequest;
import com.electricianapp.backend.dto.auth.LoginRequest;
import com.electricianapp.backend.dto.auth.RegisterRequest;
import com.electricianapp.backend.dto.auth.ResetPasswordRequest;
import com.electricianapp.backend.dto.auth.VerifyOtpRequest;
import com.electricianapp.backend.service.AuthService;
import com.electricianapp.backend.service.PasswordResetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // ---------- Forgot password (OTP flow) ----------

    @PostMapping("/forgot-password")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.forgotPassword(request);
        // Same answer whether or not the email exists — don't leak registered emails.
        return Map.of("message", "If that email is registered, an OTP has been sent");
    }

    @PostMapping("/verify-otp")
    public Map<String, String> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        String resetToken = passwordResetService.verifyOtp(request);
        return Map.of("resetToken", resetToken);
    }

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return Map.of("message", "Password changed — you can now log in");
    }
}
