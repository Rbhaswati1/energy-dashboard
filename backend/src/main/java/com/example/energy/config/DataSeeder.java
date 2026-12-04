package com.example.energy.config;

import com.example.energy.model.Device;
import com.example.energy.model.DeviceType;
import com.example.energy.model.EnergyReading;
import com.example.energy.repository.DeviceRepository;
import com.example.energy.repository.EnergyReadingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/** Fills an empty database with 30 days of hourly demo readings so the dashboard has data. */
@Component
public class DataSeeder implements CommandLineRunner {

    private final DeviceRepository devices;
    private final EnergyReadingRepository readings;
    private final boolean enabled;

    public DataSeeder(DeviceRepository devices, EnergyReadingRepository readings,
                      @Value("${energy.seed-demo-data}") boolean enabled) {
        this.devices = devices;
        this.readings = readings;
        this.enabled = enabled;
    }

    @Override
    public void run(String... args) {
        if (!enabled || devices.count() > 0) {
            return;
        }

        List<Device> saved = devices.saveAll(List.of(
                new Device("Central chiller", DeviceType.HVAC, "Roof", 45),
                new Device("Floor 2 air handler", DeviceType.HVAC, "Floor 2", 18),
                new Device("Office lighting", DeviceType.LIGHTING, "Floors 1-3", 12),
                new Device("Parking lighting", DeviceType.LIGHTING, "Basement", 6),
                new Device("CNC line A", DeviceType.MACHINERY, "Workshop", 38),
                new Device("Air compressor", DeviceType.MACHINERY, "Workshop", 22),
                new Device("Server room", DeviceType.IT, "Floor 1", 15),
                new Device("Cafeteria kitchen", DeviceType.APPLIANCE, "Ground floor", 14)));

        Random random = new Random(42);
        LocalDateTime end = LocalDateTime.now().truncatedTo(ChronoUnit.HOURS);
        LocalDateTime start = end.minusDays(30);

        List<EnergyReading> batch = new ArrayList<>();
        for (LocalDateTime t = start; !t.isAfter(end); t = t.plusHours(1)) {
            for (Device d : saved) {
                double factor = loadFactor(d.getType(), t) * (0.88 + random.nextDouble() * 0.24);
                batch.add(new EnergyReading(d, t, Math.round(d.getRatedPowerKw() * factor * 100.0) / 100.0));
            }
            if (batch.size() >= 1000) {
                readings.saveAll(batch);
                batch.clear();
            }
        }
        readings.saveAll(batch);
    }

    private double loadFactor(DeviceType type, LocalDateTime t) {
        int h = t.getHour();
        boolean weekend = t.getDayOfWeek() == DayOfWeek.SATURDAY || t.getDayOfWeek() == DayOfWeek.SUNDAY;
        boolean workHours = h >= 8 && h < 19;
        double f = switch (type) {
            case HVAC -> workHours ? 0.80 : (h >= 6 && h < 22 ? 0.45 : 0.18);
            case LIGHTING -> workHours ? 0.90 : (h >= 19 && h < 23 ? 0.50 : 0.10);
            case MACHINERY -> workHours ? 0.85 : 0.08;
            case IT -> workHours ? 0.72 : 0.50;
            case APPLIANCE -> (h >= 11 && h < 15) || (h >= 7 && h < 9) ? 0.75 : 0.12;
            default -> 0.4;
        };
        return (weekend && type != DeviceType.IT) ? f * 0.55 : f;
    }
}
