package com.example.energy.model;

import jakarta.persistence.*;

@Entity
@Table(name = "devices")
public class Device {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DeviceType type;

    @Column(length = 100)
    private String location;

    @Column(name = "rated_power_kw", nullable = false)
    private double ratedPowerKw;

    @Column(nullable = false)
    private boolean active = true;

    public Device() {}

    public Device(String name, DeviceType type, String location, double ratedPowerKw) {
        this.name = name;
        this.type = type;
        this.location = location;
        this.ratedPowerKw = ratedPowerKw;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public DeviceType getType() { return type; }
    public void setType(DeviceType type) { this.type = type; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public double getRatedPowerKw() { return ratedPowerKw; }
    public void setRatedPowerKw(double ratedPowerKw) { this.ratedPowerKw = ratedPowerKw; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
