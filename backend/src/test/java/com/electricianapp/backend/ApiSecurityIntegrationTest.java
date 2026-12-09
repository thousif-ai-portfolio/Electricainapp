package com.electricianapp.backend;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** End-to-end checks through the real HTTP layer, security filter and database. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ApiSecurityIntegrationTest {

    @Autowired private MockMvc mvc;

    @Test
    void badToken_isIgnoredOnPublicEndpoints_andRejectedWith401OnProtectedOnes() throws Exception {
        mvc.perform(get("/api/services").header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/bookings/customer/me").header("Authorization", "Bearer not-a-jwt"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/bookings/customer/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customer_cannotRejectOrAdvanceTheirOwnBooking() throws Exception {
        String token = register("CUSTOMER");
        long serviceId = ((Number) JsonPath.read(
                mvc.perform(get("/api/services")).andReturn().getResponse().getContentAsString(),
                "$[0].id")).longValue();
        long addressId = idOf(mvc.perform(post("/api/addresses").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"addressLine1":"1 Main St","city":"Bengaluru","state":"KA","pincode":"560001"}""")));
        long bookingId = idOf(mvc.perform(post("/api/bookings").header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"serviceId":%d,"addressId":%d,"bookingDate":"%s"}"""
                        .formatted(serviceId, addressId, LocalDateTime.now().plusDays(2).withNano(0)))));

        mvc.perform(patch("/api/bookings/{id}/reject", bookingId).header("Authorization", bearer(token)))
                .andExpect(status().isBadRequest());
        mvc.perform(patch("/api/bookings/{id}/status", bookingId).header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void login_isRateLimitedPerEmail() throws Exception {
        String body = "{\"email\":\"nobody-%s@test.com\",\"password\":\"wrong-password\"}"
                .formatted(UUID.randomUUID());
        for (int i = 0; i < 10; i++) {
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isTooManyRequests());
    }

    private String register(String role) throws Exception {
        String unique = UUID.randomUUID().toString().substring(0, 8);
        String phone = String.valueOf(System.nanoTime()).substring(0, 10);
        String json = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Test %s","email":"%s@test.com","password":"password123","phone":"%s","role":"%s"}"""
                                .formatted(unique, unique, phone, role)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.token");
    }

    private long idOf(org.springframework.test.web.servlet.ResultActions result) throws Exception {
        String json = result.andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(json, "$.id")).longValue();
    }

    private static String bearer(String token) {
        return "Bearer " + token;
    }
}
