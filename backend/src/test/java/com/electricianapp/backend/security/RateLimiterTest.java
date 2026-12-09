package com.electricianapp.backend.security;

import com.electricianapp.backend.exception.TooManyRequestsException;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.*;

class RateLimiterTest {

    private final AtomicLong now = new AtomicLong(1_000_000);
    private final RateLimiter limiter = new RateLimiter(new Clock() {
        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId zone) { return this; }
        @Override public Instant instant() { return Instant.ofEpochMilli(now.get()); }
    });

    @Test
    void allowsUpToMax_thenBlocks_thenResetsAfterWindow() {
        for (int i = 0; i < 3; i++) limiter.check("k", 3, Duration.ofMinutes(1));
        assertThrows(TooManyRequestsException.class, () -> limiter.check("k", 3, Duration.ofMinutes(1)));

        now.addAndGet(Duration.ofMinutes(1).toMillis());
        assertDoesNotThrow(() -> limiter.check("k", 3, Duration.ofMinutes(1)));
    }

    @Test
    void keysAreIndependent() {
        for (int i = 0; i < 3; i++) limiter.check("a", 3, Duration.ofMinutes(1));
        assertDoesNotThrow(() -> limiter.check("b", 3, Duration.ofMinutes(1)));
    }
}
