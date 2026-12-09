package com.electricianapp.backend.payment;

import java.math.BigDecimal;

/**
 * Abstraction over the payment provider. The app codes against this interface;
 * swapping the mock for a real provider (Razorpay, Stripe, ...) means adding a
 * new implementation and marking it @Primary — no other code changes.
 */
public interface PaymentGateway {

    /**
     * Charge the customer for a booking.
     *
     * @param bookingId booking being paid for (useful as a gateway reference)
     * @param amount    amount to charge
     * @param method    UPI / CARD / CASH — how the customer pays
     * @return the gateway's result: its transaction id and whether it succeeded
     */
    Result charge(Long bookingId, BigDecimal amount, String method);

    record Result(String transactionId, boolean success) {}
}
