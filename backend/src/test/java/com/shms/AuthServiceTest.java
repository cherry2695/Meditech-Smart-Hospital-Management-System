package com.shms;

import com.shms.dto.AuthDtos.*;
import com.shms.enums.Role;
import com.shms.exception.ConflictException;
import com.shms.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AuthServiceTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registerPatientAndLoginSuccess() {
        RegisterPatientRequest req = new RegisterPatientRequest();
        req.setFullName("Test Patient");
        req.setEmail("testpatient@meditech.hospital");
        req.setPhone("+1-555-0001");
        req.setPassword("Secret@123");

        AuthResponse regRes = authService.registerPatient(req);
        assertNotNull(regRes.getToken());
        assertEquals(Role.ROLE_PATIENT, regRes.getRole());

        LoginRequest loginReq = new LoginRequest();
        loginReq.setEmail("testpatient@meditech.hospital");
        loginReq.setPassword("Secret@123");
        AuthResponse loginRes = authService.login(loginReq);
        assertNotNull(loginRes.getToken());
        assertEquals("Test Patient", loginRes.getFullName());
    }

    @Test
    void duplicateEmailThrowsConflict() {
        RegisterPatientRequest req = new RegisterPatientRequest();
        req.setFullName("First User");
        req.setEmail("dup@meditech.hospital");
        req.setPhone("+1-555-0002");
        req.setPassword("Secret@123");
        authService.registerPatient(req);

        assertThrows(ConflictException.class, () -> authService.registerPatient(req));
    }

    @Test
    void invalidCredentialsThrowsBadCredentials() {
        LoginRequest loginReq = new LoginRequest();
        loginReq.setEmail("nonexistent@meditech.hospital");
        loginReq.setPassword("WrongPass");
        assertThrows(BadCredentialsException.class, () -> authService.login(loginReq));
    }

    @Test
    void unauthorizedAccessIsBlocked() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/doctors/dashboard"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/patients/dashboard"))
                .andExpect(status().isForbidden());
    }
}
