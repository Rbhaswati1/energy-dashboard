-- Reference schema (MySQL 8). Hibernate creates the same tables automatically
-- (spring.jpa.hibernate.ddl-auto=update), so running this file is optional.

CREATE DATABASE IF NOT EXISTS energy_db;
USE energy_db;

CREATE TABLE IF NOT EXISTS devices (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    type           VARCHAR(20)  NOT NULL,   -- HVAC, LIGHTING, MACHINERY, IT, APPLIANCE, OTHER
    location       VARCHAR(100),
    rated_power_kw DOUBLE       NOT NULL,
    active         BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS energy_readings (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    device_id       BIGINT   NOT NULL,
    reading_time    DATETIME NOT NULL,
    consumption_kwh DOUBLE   NOT NULL,
    CONSTRAINT fk_reading_device FOREIGN KEY (device_id) REFERENCES devices(id),
    INDEX idx_reading_time (reading_time),
    INDEX idx_reading_device (device_id)
);
