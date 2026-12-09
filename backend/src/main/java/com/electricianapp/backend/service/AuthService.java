package com.electricianapp.backend.service;

import com.electricianapp.backend.dto.auth.AuthResponse;
import com.electricianapp.backend.dto.auth.LoginRequest;
import com.electricianapp.backend.dto.auth.RegisterRequest;
import com.electricianapp.backend.entity.Customer;
import com.electricianapp.backend.entity.Electrician;
import com.electricianapp.backend.entity.User;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.exception.BadRequestException;
import com.electricianapp.backend.repository.CustomerRepository;
import com.electricianapp.backend.repository.ElectricianRepository;
import com.electricianapp.backend.repository.UserRepository;
import com.electricianapp.backend.security.JwtService;
import com.electricianapp.backend.security.RateLimiter;
import com.electricianapp.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final ElectricianRepository electricianRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RateLimiter rateLimiter;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getRole() == Role.ADMIN) {
            throw new BadRequestException("Admin accounts cannot be self-registered");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new BadRequestException("An account with this phone number already exists");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(request.getRole())
                .isActive(true)
                .build();
        user = userRepository.save(user);

        if (request.getRole() == Role.CUSTOMER) {
            customerRepository.save(Customer.builder().user(user).build());
        } else {
            electricianRepository.save(Electrician.builder().user(user).isApproved(false).build());
        }

        String token = jwtService.generateToken(new UserPrincipal(user));
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        rateLimiter.check("login:" + request.getEmail().trim().toLowerCase(Locale.ROOT), 10, Duration.ofMinutes(15));
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        String token = jwtService.generateToken(new UserPrincipal(user));
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
