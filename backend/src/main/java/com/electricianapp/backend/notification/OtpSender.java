package com.electricianapp.backend.notification;

/**
 * Abstraction over how OTPs reach the user. The app codes against this
 * interface; swapping the dev logger for real email (spring-boot-starter-mail
 * + SMTP credentials) or SMS means adding an implementation and marking it
 * @Primary — same pattern as PaymentGateway.
 */
public interface OtpSender {

    void send(String email, String otp);
}
