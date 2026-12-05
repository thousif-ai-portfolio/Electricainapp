package com.electricianapp.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

/** Boots the whole app on a fresh Postgres: Flyway migrations run and Hibernate validates the schema. */
@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ElectricianServiceAppApplicationTests {

	@Test
	void contextLoads() {
	}

}
