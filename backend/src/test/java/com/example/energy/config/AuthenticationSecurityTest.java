package com.example.energy.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "app.auth.username=test-user",
                "app.auth.password=test-password"
        })
class AuthenticationSecurityTest {

    @Autowired
    private TestRestTemplate http;

    @Test
    void reportsLocalSignInConfigurationAndProtectsDashboardApi() {
        ResponseEntity<Map> status = http.getForEntity("/api/auth/status", Map.class);
        ResponseEntity<String> dashboard = http.getForEntity("/api/dashboard/summary", String.class);

        assertEquals(HttpStatus.OK, status.getStatusCode());
        assertEquals(Boolean.TRUE, status.getBody().get("configured"));
        assertEquals(HttpStatus.UNAUTHORIZED, dashboard.getStatusCode());
    }

    @Test
    void csrfEndpointIssuesTokenAndCookie() {
        ResponseEntity<String> response = http.getForEntity("/api/auth/csrf", String.class);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody() != null && !response.getBody().isBlank());
        assertTrue(response.getHeaders().getValuesAsList("Set-Cookie").stream()
                .anyMatch(cookie -> cookie.startsWith("XSRF-TOKEN=")));
    }

    @Test
    void acceptsConfiguredCredentialsWithCsrfProtection() {
        ResponseEntity<String> csrf = http.getForEntity("/api/auth/csrf", String.class);
        String csrfCookie = csrf.getHeaders().getValuesAsList(HttpHeaders.SET_COOKIE).stream()
                .filter(cookie -> cookie.startsWith("XSRF-TOKEN="))
                .findFirst()
                .orElseThrow()
                .split(";", 2)[0];

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        headers.set(HttpHeaders.COOKIE, csrfCookie);
        headers.set("X-XSRF-TOKEN", csrf.getBody());
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("username", "test-user");
        form.add("password", "test-password");

        ResponseEntity<Void> login = http.exchange(
                "/api/auth/login", HttpMethod.POST, new HttpEntity<>(form, headers), Void.class);

        assertEquals(HttpStatus.NO_CONTENT, login.getStatusCode());

        String sessionCookie = login.getHeaders().getValuesAsList(HttpHeaders.SET_COOKIE).stream()
                .filter(cookie -> cookie.startsWith("JSESSIONID="))
                .findFirst()
                .orElseThrow()
                .split(";", 2)[0];
        HttpHeaders sessionHeaders = new HttpHeaders();
        sessionHeaders.set(HttpHeaders.COOKIE, sessionCookie);
        ResponseEntity<Map> currentUser = http.exchange(
                "/api/auth/me", HttpMethod.GET, new HttpEntity<>(sessionHeaders), Map.class);

        assertEquals(HttpStatus.OK, currentUser.getStatusCode());
        assertEquals("test-user", currentUser.getBody().get("username"));
    }
}
