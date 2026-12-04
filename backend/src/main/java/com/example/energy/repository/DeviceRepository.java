package com.example.energy.repository;

import com.example.energy.model.Device;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeviceRepository extends JpaRepository<Device, Long> {
    long countByActiveTrue();
}
