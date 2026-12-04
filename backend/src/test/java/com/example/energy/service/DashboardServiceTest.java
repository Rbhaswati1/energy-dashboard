package com.example.energy.service;

import com.example.energy.dto.DailyPoint;
import com.example.energy.repository.DeviceRepository;
import com.example.energy.repository.EnergyReadingRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DashboardServiceTest {

    @Test
    void dailyIncludesZeroesForDaysWithoutReadings() {
        EnergyReadingRepository readings = mock(EnergyReadingRepository.class);
        LocalDate today = LocalDate.now();
        when(readings.dailyTotals(any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(Collections.singletonList(new Object[]{today, 2.5}));

        DashboardService service = new DashboardService(
                readings, mock(DeviceRepository.class), 8.0, 0.82);

        List<DailyPoint> points = service.daily(3);

        assertEquals(List.of(today.minusDays(2), today.minusDays(1), today),
                points.stream().map(DailyPoint::date).toList());
        assertEquals(List.of(0.0, 0.0, 2.5),
                points.stream().map(DailyPoint::kwh).toList());
    }
}
