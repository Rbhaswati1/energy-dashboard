package com.example.energy.service;

import com.example.energy.dto.*;
import com.example.energy.model.DeviceType;
import com.example.energy.repository.DeviceRepository;
import com.example.energy.repository.EnergyReadingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final EnergyReadingRepository readings;
    private final DeviceRepository devices;
    private final double tariffPerKwh;
    private final double co2PerKwh;

    public DashboardService(EnergyReadingRepository readings,
                            DeviceRepository devices,
                            @Value("${energy.tariff-per-kwh}") double tariffPerKwh,
                            @Value("${energy.co2-kg-per-kwh}") double co2PerKwh) {
        this.readings = readings;
        this.devices = devices;
        this.tariffPerKwh = tariffPerKwh;
        this.co2PerKwh = co2PerKwh;
    }

    public DashboardSummary summary() {
        LocalDate today = LocalDate.now();
        LocalDateTime startToday = today.atStartOfDay();
        LocalDateTime startTomorrow = today.plusDays(1).atStartOfDay();
        LocalDateTime startYesterday = today.minusDays(1).atStartOfDay();
        LocalDateTime startMonth = today.withDayOfMonth(1).atStartOfDay();

        double todayKwh = readings.sumBetween(startToday, startTomorrow);
        double yesterdayKwh = readings.sumBetween(startYesterday, startToday);
        double change = yesterdayKwh == 0 ? 0 : (todayKwh - yesterdayKwh) / yesterdayKwh * 100.0;
        double monthKwh = readings.sumBetween(startMonth, startTomorrow);

        LocalDateTime latest = readings.findLatestReadingTime();
        double currentLoad = latest == null ? 0 : readings.sumAt(latest);

        HourlyPoint peak = hourly(today).stream()
                .max(Comparator.comparingDouble(HourlyPoint::kwh))
                .orElse(new HourlyPoint(0, 0));

        return new DashboardSummary(
                round(todayKwh), round(yesterdayKwh), round(change),
                round(monthKwh), round(monthKwh * tariffPerKwh), round(monthKwh * co2PerKwh),
                round(currentLoad), peak.hour(), round(peak.kwh()),
                devices.countByActiveTrue(), devices.count());
    }

    public List<DailyPoint> daily(int days) {
        int n = clamp(days, 1, 365);
        LocalDate today = LocalDate.now();
        LocalDate firstDay = today.minusDays(n - 1L);
        LocalDateTime from = firstDay.atStartOfDay();
        LocalDateTime to = today.plusDays(1).atStartOfDay();
        Map<LocalDate, Double> totalsByDay = new HashMap<>();
        for (Object[] row : readings.dailyTotals(from, to)) {
            totalsByDay.put(toLocalDate(row[0]), ((Number) row[1]).doubleValue());
        }

        List<DailyPoint> points = new ArrayList<>(n);
        for (int day = 0; day < n; day++) {
            LocalDate date = firstDay.plusDays(day);
            points.add(new DailyPoint(date, round(totalsByDay.getOrDefault(date, 0.0))));
        }
        return points;
    }

    public List<HourlyPoint> hourly(LocalDate date) {
        LocalDateTime from = date.atStartOfDay();
        return readings.hourlyTotals(from, from.plusDays(1)).stream()
                .map(row -> new HourlyPoint(((Number) row[0]).intValue(),
                        round(((Number) row[1]).doubleValue())))
                .toList();
    }

    public List<LabelValue> byType(int days) {
        int n = clamp(days, 1, 365);
        LocalDateTime from = LocalDate.now().minusDays(n - 1L).atStartOfDay();
        LocalDateTime to = LocalDate.now().plusDays(1).atStartOfDay();
        return readings.totalsByType(from, to).stream()
                .map(row -> new LabelValue(((DeviceType) row[0]).name(),
                        round(((Number) row[1]).doubleValue())))
                .toList();
    }

    public List<LabelValue> topDevices(int days, int limit) {
        int n = clamp(days, 1, 365);
        LocalDateTime from = LocalDate.now().minusDays(n - 1L).atStartOfDay();
        LocalDateTime to = LocalDate.now().plusDays(1).atStartOfDay();
        return readings.topDevices(from, to, PageRequest.of(0, clamp(limit, 1, 20))).stream()
                .map(row -> new LabelValue((String) row[0], round(((Number) row[1]).doubleValue())))
                .toList();
    }

    // Different databases/Hibernate versions return LocalDate, java.sql.Date or String for date casts.
    private static LocalDate toLocalDate(Object value) {
        if (value instanceof LocalDate d) return d;
        if (value instanceof java.sql.Date d) return d.toLocalDate();
        return LocalDate.parse(value.toString().substring(0, 10));
    }

    private static int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }

    private static double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
