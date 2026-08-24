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
import org.springframework.beans.factory.annotation.Value;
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

    // Admin credentials come from configuration — never hardcoded, so they can
    // differ per environment and never land in version control.
    // Set APP_ADMIN_EMAIL / APP_ADMIN_PASSWORD (see docker-compose.yml).
    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.phone:0000000000}")
    private String adminPhone;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedCatalog();
    }

    private void seedAdmin() {
        if (adminEmail == null || adminEmail.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {
            log.warn("No admin credentials configured (app.admin.email / app.admin.password) "
                    + "— skipping admin seeding.");
            return;
        }
        if (userRepository.findByEmail(adminEmail).isPresent()) return;

        // Phone is unique across all users. When the configured admin email
        // changes but an older admin still holds the placeholder number, the
        // insert would fail and take the whole application down with it —
        // skipping is the safe outcome, since an admin already exists.
        if (userRepository.existsByPhone(adminPhone)) {
            log.warn("Admin phone {} is already in use — skipping admin seeding for {}. "
                    + "Set app.admin.phone to a free number if you want this account created.",
                    adminPhone, adminEmail);
            return;
        }

        User admin = User.builder()
                .name("Administrator")
                .email(adminEmail)
                .password(passwordEncoder.encode(adminPassword))
                .phone(adminPhone)
                .role(Role.ADMIN)
                .isActive(true)
                .build();
        userRepository.save(admin);
        // Deliberately does NOT log the password.
        log.info("Seeded ADMIN account: {}", adminEmail);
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
