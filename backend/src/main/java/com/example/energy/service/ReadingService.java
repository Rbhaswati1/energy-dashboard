package com.example.energy.service;

import com.example.energy.dto.ReadingRequest;
import com.example.energy.dto.ReadingResponse;
import com.example.energy.model.Device;
import com.example.energy.model.EnergyReading;
import com.example.energy.repository.EnergyReadingRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReadingService {

    private final EnergyReadingRepository readings;
    private final DeviceService deviceService;

    public ReadingService(EnergyReadingRepository readings, DeviceService deviceService) {
        this.readings = readings;
        this.deviceService = deviceService;
    }

    @Transactional
    public ReadingResponse add(ReadingRequest req) {
        Device device = deviceService.findById(req.deviceId());
        EnergyReading saved = readings.save(
                new EnergyReading(device, req.readingTime(), req.consumptionKwh()));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ReadingResponse> recent(int limit) {
        int size = Math.max(1, Math.min(limit, 200));
        return readings.findRecent(PageRequest.of(0, size)).stream()
                .map(this::toResponse).toList();
    }

    private ReadingResponse toResponse(EnergyReading r) {
        return new ReadingResponse(r.getId(), r.getDevice().getId(), r.getDevice().getName(),
                r.getReadingTime(), r.getConsumptionKwh());
    }
}
