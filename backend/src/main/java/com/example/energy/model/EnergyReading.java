package com.example.energy.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "energy_readings",
       indexes = {
           @Index(name = "idx_reading_time", columnList = "reading_time"),
           @Index(name = "idx_reading_device", columnList = "device_id")
       })
public class EnergyReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    @Column(name = "reading_time", nullable = false)
    private LocalDateTime readingTime;

    /** Energy used in the hour starting at readingTime. 1 kWh in one hour = 1 kW average load. */
    @Column(name = "consumption_kwh", nullable = false)
    private double consumptionKwh;

    public EnergyReading() {}

    public EnergyReading(Device device, LocalDateTime readingTime, double consumptionKwh) {
        this.device = device;
        this.readingTime = readingTime;
        this.consumptionKwh = consumptionKwh;
    }

    public Long getId() { return id; }
    public Device getDevice() { return device; }
    public void setDevice(Device device) { this.device = device; }
    public LocalDateTime getReadingTime() { return readingTime; }
    public void setReadingTime(LocalDateTime readingTime) { this.readingTime = readingTime; }
    public double getConsumptionKwh() { return consumptionKwh; }
    public void setConsumptionKwh(double consumptionKwh) { this.consumptionKwh = consumptionKwh; }
}
