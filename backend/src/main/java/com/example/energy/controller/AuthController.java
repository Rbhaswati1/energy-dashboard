package com.example.energy.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final String username;
    private final String password;

    public AuthController(
            @Value("${app.auth.username:}") String username,
            @Value("${app.auth.password:}") String password) {
        this.username = username;
        this.password = password;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return Map.of("configured", !username.isBlank() && !password.isBlank());
    }

    @GetMapping("/csrf")
    public String csrf(CsrfToken csrfToken) {
        return csrfToken.getToken();
    }

    @GetMapping("/me")
    public Map<String, String> me(@AuthenticationPrincipal UserDetails user) {
        return Map.of(
                "username", user.getUsername(),
                "name", user.getUsername());
    }
}
