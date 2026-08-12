package com.electricianapp.backend.payment;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Default gateway used until a real provider is configured. Always succeeds and
 * generates the transaction id server-side (the client can no longer invent one).
 *
 * To go live with a real provider:
 *   1. Add its SDK to pom.xml (e.g. com.razorpay:razorpay-java).
 *   2. Implement PaymentGateway calling the provider with your merchant keys
 *      (read them from environment variables, never hard-code).
 *   3. Annotate the new implementation with @Primary.
 */
@Component
@Slf4j
public class MockPaymentGateway implements PaymentGateway {

    @Override
    public Result charge(Long bookingId, BigDecimal amount, String method) {
        String transactionId = "MOCK-" + UUID.randomUUID();
        log.info("Mock gateway: charged ₹{} via {} for booking {} (txn {})",
                amount, method, bookingId, transactionId);
        return new Result(transactionId, true);
    }
}
