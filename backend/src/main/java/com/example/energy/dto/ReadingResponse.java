package com.example.energy.dto;

import java.time.LocalDateTime;

public record ReadingResponse(Long id, Long deviceId, String deviceName,
                              LocalDateTime readingTime, double consumptionKwh) {
}
