package com.example.energy.service;

import com.example.energy.dto.DeviceRequest;
import com.example.energy.exception.ResourceNotFoundException;
import com.example.energy.model.Device;
import com.example.energy.repository.DeviceRepository;
import com.example.energy.repository.EnergyReadingRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DeviceService {

    private final DeviceRepository devices;
    private final EnergyReadingRepository readings;

    public DeviceService(DeviceRepository devices, EnergyReadingRepository readings) {
        this.devices = devices;
        this.readings = readings;
    }

    @Transactional(readOnly = true)
    public List<Device> findAll() {
        return devices.findAll(Sort.by("name"));
    }

    @Transactional(readOnly = true)
    public Device findById(Long id) {
        return devices.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Device " + id + " not found"));
    }

    @Transactional
    public Device create(DeviceRequest req) {
        Device d = new Device();
        apply(d, req);
        return devices.save(d);
    }

    @Transactional
    public Device update(Long id, DeviceRequest req) {
        Device d = findById(id);
        apply(d, req);
        return devices.save(d);
    }

    @Transactional
    public void delete(Long id) {
        Device d = findById(id);
        readings.deleteByDeviceId(id);
        devices.delete(d);
    }

    private void apply(Device d, DeviceRequest req) {
        d.setName(req.name().trim());
        d.setType(req.type());
        d.setLocation(req.location());
        d.setRatedPowerKw(req.ratedPowerKw());
        if (req.active() != null) {
            d.setActive(req.active());
        }
    }
}
