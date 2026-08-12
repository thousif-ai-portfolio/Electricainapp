package com.electricianapp.backend.controller;

import com.electricianapp.backend.dto.payment.CreatePaymentRequest;
import com.electricianapp.backend.dto.payment.PaymentResponse;
import com.electricianapp.backend.security.CurrentUser;
import com.electricianapp.backend.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final CurrentUser currentUser;

    @PostMapping
    public PaymentResponse pay(@Valid @RequestBody CreatePaymentRequest request) {
        return paymentService.pay(currentUser.userId(), request);
    }
}
