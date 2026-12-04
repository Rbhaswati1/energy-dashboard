package com.example.energy.dto;

public record DashboardSummary(
        double todayKwh,
        double yesterdayKwh,
        double changePercent,
        double monthKwh,
        double monthCost,
        double monthCo2Kg,
        double currentLoadKw,
        int peakHour,
        double peakHourKwh,
        long activeDevices,
        long totalDevices) {
}
