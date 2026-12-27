package com.shms.controller;

import com.shms.dto.HospitalDtos.*;
import com.shms.service.PatientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(patientService.getDashboard(auth.getName()));
    }

    @GetMapping("/profile")
    public ResponseEntity<PatientSummaryDto> getProfile(Authentication auth) {
        var profile = patientService.getPatientByEmail(auth.getName());
        return ResponseEntity.ok((PatientSummaryDto) patientService.getDashboard(auth.getName()).get("profile"));
    }

    @PutMapping("/profile")
    public ResponseEntity<PatientSummaryDto> updateProfile(Authentication auth,
                                                           @Valid @RequestBody UpdatePatientProfileRequest request) {
        return ResponseEntity.ok(patientService.updateProfile(auth.getName(), request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentDto>> getAppointments(Authentication auth) {
        return ResponseEntity.ok(patientService.getAppointments(auth.getName()));
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentDto> bookAppointment(Authentication auth,
                                                          @Valid @RequestBody BookAppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.bookAppointment(auth.getName(), request));
    }

    @GetMapping("/appointments/{id}")
    public ResponseEntity<AppointmentDto> getAppointmentById(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(patientService.getAppointmentById(auth.getName(), id));
    }

    @PatchMapping("/appointments/{id}/cancel")
    public ResponseEntity<AppointmentDto> cancelAppointment(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(patientService.cancelAppointment(auth.getName(), id));
    }

    @PostMapping("/appointments/{id}/pay")
    public ResponseEntity<PaymentDto> payAppointment(Authentication auth,
                                                     @PathVariable Long id,
                                                     @RequestBody(required = false) Map<String, String> body) {
        String method = body != null ? body.getOrDefault("paymentMethod", "SIMULATED_CARD") : "SIMULATED_CARD";
        return ResponseEntity.ok(patientService.payForAppointment(auth.getName(), id, method));
    }

    @GetMapping("/medical-history")
    public ResponseEntity<List<MedicalRecordDto>> getMedicalHistory(Authentication auth) {
        return ResponseEntity.ok(patientService.getMedicalHistory(auth.getName()));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<List<PrescriptionDto>> getPrescriptions(Authentication auth) {
        return ResponseEntity.ok(patientService.getPrescriptions(auth.getName()));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentDto>> getPayments(Authentication auth) {
        return ResponseEntity.ok(patientService.getPayments(auth.getName()));
    }
}
