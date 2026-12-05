package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.auth.ForgotPasswordRequest;
import com.electricianapp.backend.dto.auth.ResetPasswordRequest;
import com.electricianapp.backend.dto.auth.VerifyOtpRequest;
import com.electricianapp.backend.entity.PasswordResetOtp;
import com.electricianapp.backend.entity.User;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.notification.OtpSender;
import com.electricianapp.backend.repository.PasswordResetOtpRepository;
import com.electricianapp.backend.repository.UserRepository;
import com.electricianapp.backend.security.RateLimiter;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private static final int OTP_VALID_MINUTES = 10;
    private static final int MAX_ATTEMPTS = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final OtpSender otpSender;
    private final RateLimiter rateLimiter;

    /**
     * Step 1: generate and send an OTP. Always succeeds from the caller's point
     * of view — we never reveal whether an email is registered (that would let
     * attackers probe for accounts).
     */
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String email = request.getEmail().trim();
        // Checked before the lookup so known and unknown emails behave the same.
        rateLimiter.check("forgot:" + email.toLowerCase(Locale.ROOT), 3, Duration.ofMinutes(15));
        if (userRepository.findByEmail(email).isEmpty()) {
            return; // silently ignore unknown emails
        }

        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));

        // One pending reset per email — replace any earlier one. The flush is
        // required: without it Hibernate orders the INSERT before the DELETE and
        // the unique constraint on email rejects the second request.
        otpRepository.deleteByEmail(email);
        otpRepository.flush();
        otpRepository.save(PasswordResetOtp.builder()
                .email(email)
                .otpHash(passwordEncoder.encode(otp))
                .expiresAt(LocalDateTime.now().plusMinutes(OTP_VALID_MINUTES))
                .build());

        otpSender.send(email, otp);
    }

    /** Step 2: check the OTP. On success returns a resetToken for step 3. */
    @Transactional
    public String verifyOtp(VerifyOtpRequest request) {
        String email = request.getEmail().trim();
        rateLimiter.check("verify:" + email.toLowerCase(Locale.ROOT), 10, Duration.ofMinutes(15));
        PasswordResetOtp record = otpRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP"));

        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            otpRepository.delete(record);
            throw new BadRequestException("OTP has expired — request a new one");
        }
        if (record.getAttempts() >= MAX_ATTEMPTS) {
            otpRepository.delete(record);
            throw new BadRequestException("Too many wrong attempts — request a new OTP");
        }
        if (!passwordEncoder.matches(request.getOtp(), record.getOtpHash())) {
            record.setAttempts(record.getAttempts() + 1);
            otpRepository.save(record);
            throw new BadRequestException("Incorrect OTP");
        }

        record.setVerified(true);
        record.setResetToken(UUID.randomUUID().toString());
        otpRepository.save(record);
        return record.getResetToken();
    }

    /** Step 3: set the new password (requires the token from step 2). */
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        String email = request.getEmail().trim();
        PasswordResetOtp record = otpRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset request"));

        if (!Boolean.TRUE.equals(record.getVerified())
                || record.getResetToken() == null
                || !record.getResetToken().equals(request.getResetToken())
                || record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Invalid or expired reset request");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset request"));
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // The reset is one-shot — remove the record so the token can't be reused.
        otpRepository.delete(record);
    }
}
