package com.example.energy.controller;

import com.example.energy.dto.ReadingRequest;
import com.example.energy.dto.ReadingResponse;
import com.example.energy.service.ReadingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/readings")
public class ReadingController {

    private final ReadingService service;

    public ReadingController(ReadingService service) {
        this.service = service;
    }

    @GetMapping("/recent")
    public List<ReadingResponse> recent(@RequestParam(defaultValue = "20") int limit) {
        return service.recent(limit);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReadingResponse add(@Valid @RequestBody ReadingRequest req) {
        return service.add(req);
    }
}
