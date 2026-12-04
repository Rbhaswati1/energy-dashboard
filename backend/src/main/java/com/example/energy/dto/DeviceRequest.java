package com.example.energy.dto;

import com.example.energy.model.DeviceType;
import jakarta.validation.constraints.*;

public record DeviceRequest(
        @NotBlank(message = "Name is required") @Size(max = 100) String name,
        @NotNull(message = "Type is required") DeviceType type,
        @Size(max = 100) String location,
        @Positive(message = "Rated power must be greater than 0") double ratedPowerKw,
        Boolean active) {
}
