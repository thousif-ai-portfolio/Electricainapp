package com.electricianapp.backend.security;

import com.electricianapp.backend.exception.TooManyRequestsException;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Fixed-window, in-memory request limiter keyed by an arbitrary string (we key
 * by action + email, so it works behind any proxy and can't be dodged by faking
 * an IP header). Per-instance only: fine for a single backend.
 */
@Component
public class RateLimiter {

    private static final int CLEANUP_THRESHOLD = 10_000;

    private record Window(long startMillis, int count) {}

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public RateLimiter() {
        this(Clock.systemUTC());
    }

    RateLimiter(Clock clock) {
        this.clock = clock;
    }

    /** Throws TooManyRequestsException once {@code key} exceeds {@code max} calls within {@code window}. */
    public void check(String key, int max, Duration window) {
        long now = clock.millis();
        long windowMs = window.toMillis();
        if (windows.size() > CLEANUP_THRESHOLD) {
            windows.values().removeIf(w -> now - w.startMillis() >= windowMs);
        }
        Window w = windows.compute(key, (k, old) ->
                old == null || now - old.startMillis() >= windowMs
                        ? new Window(now, 1)
                        : new Window(old.startMillis(), old.count() + 1));
        if (w.count() > max) {
            throw new TooManyRequestsException("Too many attempts — please wait a few minutes and try again");
        }
    }
}
