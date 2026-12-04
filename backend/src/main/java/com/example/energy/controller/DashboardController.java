package com.example.energy.controller;

import com.example.energy.dto.*;
import com.example.energy.service.DashboardService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/summary")
    public DashboardSummary summary() {
        return service.summary();
    }

    @GetMapping("/daily")
    public List<DailyPoint> daily(@RequestParam(defaultValue = "14") int days) {
        return service.daily(days);
    }

    @GetMapping("/hourly")
    public List<HourlyPoint> hourly(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return service.hourly(date != null ? date : LocalDate.now());
    }

    @GetMapping("/by-type")
    public List<LabelValue> byType(@RequestParam(defaultValue = "30") int days) {
        return service.byType(days);
    }

    @GetMapping("/top-devices")
    public List<LabelValue> topDevices(@RequestParam(defaultValue = "7") int days,
                                       @RequestParam(defaultValue = "5") int limit) {
        return service.topDevices(days, limit);
    }
}
