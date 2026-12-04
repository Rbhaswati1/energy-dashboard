package com.example.energy.dto;

import java.time.LocalDate;

public record DailyPoint(LocalDate date, double kwh) {
}
