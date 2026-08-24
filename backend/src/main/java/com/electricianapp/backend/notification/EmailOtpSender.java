package com.electricianapp.backend.notification;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Primary;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

/**
 * Real email delivery via SMTP. Only activates when spring.mail.username is
 * configured — otherwise LoggingOtpSender (the dev fallback) is used.
 *
 * To enable with Gmail, set these environment variables on the backend
 * (docker-compose.yml -> backend -> environment):
 *   SPRING_MAIL_HOST: smtp.gmail.com
 *   SPRING_MAIL_PORT: "587"
 *   SPRING_MAIL_USERNAME: your@gmail.com
 *   SPRING_MAIL_PASSWORD: your-16-char-app-password   (NOT your Gmail password)
 *   SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH: "true"
 *   SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE: "true"
 *
 * Create an app password at https://myaccount.google.com/apppasswords
 * (requires 2-step verification on the Google account).
 */
@Component
@Primary
@ConditionalOnProperty(name = "spring.mail.username")
@RequiredArgsConstructor
@Slf4j
public class EmailOtpSender implements OtpSender {

    private final JavaMailSender mailSender;

    @Override
    public void send(String email, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Your Electrician App password reset code");
        message.setText("Your one-time code is: " + otp + "\n\n"
                + "It is valid for 10 minutes. If you didn't request this, ignore this email.");
        mailSender.send(message);
        log.info("Password reset OTP emailed to {}", email);
    }
}
