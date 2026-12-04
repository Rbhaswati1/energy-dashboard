package com.example.energy.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public record ReadingRequest(
        @NotNull(message = "Device is required") Long deviceId,
        @NotNull(message = "Reading time is required") LocalDateTime readingTime,
        @PositiveOrZero(message = "Consumption cannot be negative") double consumptionKwh) {
}
