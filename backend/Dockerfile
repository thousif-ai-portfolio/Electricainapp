# ---- Build stage: compile the Spring Boot jar with Maven + JDK 21 ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy the pom first and pre-download dependencies. This layer is cached as long
# as pom.xml doesn't change, so day-to-day code edits rebuild much faster.
COPY pom.xml .
RUN mvn -q dependency:go-offline

# Now copy the source and build. Skip tests here to keep image builds fast;
# run tests separately in CI.
COPY src ./src
RUN mvn -q clean package -DskipTests

# ---- Runtime stage: small JRE image with just the jar ----
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as a non-root user for safety. /uploads must exist and be owned by that
# user BEFORE the volume is created from it, or uploads will fail on permission.
RUN useradd --system --uid 1001 spring \
    && mkdir /uploads \
    && chown spring:spring /uploads
USER spring

COPY --from=build /app/target/backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
