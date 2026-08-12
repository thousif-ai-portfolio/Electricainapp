package com.electricianapp.backend.config;

import com.electricianapp.backend.entity.ElectricalService;
import com.electricianapp.backend.entity.ServiceCategory;
import com.electricianapp.backend.entity.User;
import com.electricianapp.backend.entity.enums.Role;
import com.electricianapp.backend.repository.ElectricalServiceRepository;
import com.electricianapp.backend.repository.ServiceCategoryRepository;
import com.electricianapp.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Seeds baseline data on startup so the app is usable out of the box:
 *  - one ADMIN account (admins cannot self-register, so one must be seeded)
 *  - the service catalog (categories + services) from the requirements doc
 *
 * Everything here is idempotent — it only inserts when the data is missing, so
 * it is safe to run on every boot.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ServiceCategoryRepository categoryRepository;
    private final ElectricalServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    // Default admin credentials. Override via env vars in production.
    private static final String ADMIN_EMAIL = "admin@electrician.app";
    private static final String ADMIN_PASSWORD = "admin12345";

    @Override
    public void run(String... args) {
        seedAdmin();
        seedCatalog();
    }

    private void seedAdmin() {
        if (userRepository.findByEmail(ADMIN_EMAIL).isPresent()) return;

        User admin = User.builder()
                .name("Administrator")
                .email(ADMIN_EMAIL)
                .password(passwordEncoder.encode(ADMIN_PASSWORD))
                .phone("0000000000")
                .role(Role.ADMIN)
                .isActive(true)
                .build();
        userRepository.save(admin);
        log.info("Seeded ADMIN account: {} / {}", ADMIN_EMAIL, ADMIN_PASSWORD);
    }

    private void seedCatalog() {
        // Per-item idempotent: top up any missing categories/services without
        // touching existing rows. Safe even when the DB already has real data.
        ServiceCategory installation = category("Installation",
                "Installing new electrical fixtures and appliances");
        ServiceCategory repair = category("Repair & Maintenance",
                "Repairs, replacements and safety checks");
        ServiceCategory wiring = category("Wiring",
                "New wiring and rewiring work");
        ServiceCategory emergency = category("Emergency",
                "Urgent and same-day callouts");
        ServiceCategory smartHome = category("Smart Home",
                "Smart devices and home automation");

        int added = 0;
        // Repair & Maintenance
        added += service(repair, "Fan Repair", "Repairing ceiling and exhaust fans",
                new BigDecimal("299.00"), 60);
        added += service(repair, "Fuse Repair", "Repairing or replacing electrical fuse",
                new BigDecimal("249.00"), 30);
        added += service(repair, "Inverter Repair", "Troubleshooting and repairing inverters",
                new BigDecimal("599.00"), 90);
        added += service(repair, "Geyser Repair", "Diagnosing and repairing geyser issues",
                new BigDecimal("499.00"), 60);
        added += service(repair, "AC Electrical Repair", "Electrical troubleshooting for AC units",
                new BigDecimal("799.00"), 90);
        added += service(repair, "Electrical Safety Inspection", "Complete electrical safety inspection",
                new BigDecimal("999.00"), 120);

        // Installation
        added += service(installation, "Fan Installation", "Installing ceiling or exhaust fans",
                new BigDecimal("500.00"), 60);
        added += service(installation, "Switch Installation", "Installing new switches",
                new BigDecimal("199.00"), 30);
        added += service(installation, "Socket Installation", "Installing electrical sockets",
                new BigDecimal("249.00"), 30);
        added += service(installation, "MCB Installation", "Installing or replacing MCB",
                new BigDecimal("599.00"), 60);
        added += service(installation, "Inverter Installation", "Installing home inverter systems",
                new BigDecimal("999.00"), 120);
        added += service(installation, "Geyser Installation", "Electrical installation for geysers",
                new BigDecimal("699.00"), 90);
        added += service(installation, "Doorbell Installation", "Installing wired or wireless doorbells",
                new BigDecimal("299.00"), 45);
        added += service(installation, "CCTV Installation", "Installing and connecting CCTV systems",
                new BigDecimal("1499.00"), 180);

        // Emergency
        added += service(emergency, "Short Circuit Repair", "Diagnosing and fixing short circuits",
                new BigDecimal("799.00"), 90);
        added += service(emergency, "Power Failure Diagnosis", "Finding the cause of power failure",
                new BigDecimal("599.00"), 60);

        // Smart Home
        added += service(smartHome, "Door Lock Installation", "Installing smart electrical locks",
                new BigDecimal("999.00"), 120);
        added += service(smartHome, "Smart Switch Installation", "Installing Wi-Fi-enabled smart switches",
                new BigDecimal("699.00"), 60);
        added += service(smartHome, "Smart Light Installation", "Installing smart lighting systems",
                new BigDecimal("599.00"), 60);

        // Wiring
        added += service(wiring, "Earthing Installation", "Installing or improving electrical earthing",
                new BigDecimal("1499.00"), 180);
        added += service(wiring, "Full House Wiring", "Complete electrical wiring for a house",
                new BigDecimal("4999.00"), 480);   // ~1 working day
        added += service(wiring, "Rewiring", "Replacing old or damaged wiring",
                new BigDecimal("3999.00"), 360);   // ~6 hours

        if (added > 0) log.info("Seeded {} missing catalog service(s)", added);
    }

    /** Get an existing category by name (case-insensitive) or create it. */
    private ServiceCategory category(String name, String description) {
        return categoryRepository.findByCategoryNameIgnoreCase(name)
                .orElseGet(() -> categoryRepository.save(ServiceCategory.builder()
                        .categoryName(name)
                        .description(description)
                        .isActive(true)
                        .build()));
    }

    /** Create the service only if one with the same name doesn't already exist. Returns 1 if inserted, else 0. */
    private int service(ServiceCategory category, String name, String description,
                        BigDecimal price, int durationMinutes) {
        if (serviceRepository.existsByServiceNameIgnoreCase(name)) return 0;
        serviceRepository.save(ElectricalService.builder()
                .category(category)
                .serviceName(name)
                .description(description)
                .basePrice(price)
                .durationMinutes(durationMinutes)
                .isActive(true)
                .build());
        return 1;
    }
}
