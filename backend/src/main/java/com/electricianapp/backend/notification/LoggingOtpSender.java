package com.electricianapp.backend.notification;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Dev-mode sender: prints the OTP to the backend log instead of emailing it.
 * View it with:  docker compose logs backend | grep OTP
 *
 * To send real email: add spring-boot-starter-mail, configure SMTP credentials
 * via environment variables, implement OtpSender with JavaMailSender, and mark
 * that bean @Primary.
 */
@Component
@Slf4j
public class LoggingOtpSender implements OtpSender {

    @Override
    public void send(String email, String otp) {
        log.info("PASSWORD RESET OTP for {}: {}  (valid 10 minutes)", email, otp);
    }
}
