package com.togway;

import com.togway.dto.AuthRequest;
import com.togway.dto.AuthResponse;
import com.togway.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @Test
    @DisplayName("Admin authentication with correct credentials succeeds and returns JWT token")
    void testSuccessfulLogin() {
        AuthRequest request = new AuthRequest();
        request.setUsername("admin");
        request.setPassword("Admin@Togway2026!");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertNotNull(response.getToken());
        assertFalse(response.getToken().isBlank());
        assertEquals("admin", response.getUsername());
        assertEquals("ROLE_ADMIN", response.getRole());
    }

    @Test
    @DisplayName("Admin authentication with incorrect password throws BadCredentialsException")
    void testFailedLogin() {
        AuthRequest request = new AuthRequest();
        request.setUsername("admin");
        request.setPassword("WrongPassword123!");

        assertThrows(BadCredentialsException.class, () -> {
            authService.login(request);
        });
    }
}

