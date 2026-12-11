package com.electricianapp.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

/** Lightweight liveness check for load balancers and uptime monitors. */
@RestController
public class HealthController {

    private final Instant startedAt = Instant.now();

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
                "status", "UP",
                "startedAt", startedAt.toString(),
                "time", Instant.now().toString());
    }
}
