package com.shms.controller;

import com.shms.dto.HospitalDtos.*;
import com.shms.entity.DoctorBlockedDate;
import com.shms.enums.AppointmentStatus;
import com.shms.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication auth) {
        return ResponseEntity.ok(doctorService.getDashboard(auth.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<DoctorSummaryDto> updateProfile(Authentication auth,
                                                          @Valid @RequestBody UpdateDoctorProfileRequest request) {
        return ResponseEntity.ok(doctorService.updateProfile(auth.getName(), request));
    }

    @GetMapping("/working-hours")
    public ResponseEntity<List<WorkingHoursDto>> getWorkingHours(Authentication auth) {
        return ResponseEntity.ok(doctorService.getWorkingHours(auth.getName()));
    }

    @PutMapping("/working-hours")
    public ResponseEntity<List<WorkingHoursDto>> updateWorkingHours(Authentication auth,
                                                                    @Valid @RequestBody List<WorkingHoursUpdateItem> items) {
        return ResponseEntity.ok(doctorService.updateWorkingHours(auth.getName(), items));
    }

    @GetMapping("/blocked-dates")
    public ResponseEntity<List<DoctorBlockedDate>> getBlockedDates(Authentication auth) {
        return ResponseEntity.ok(doctorService.getBlockedDates(auth.getName()));
    }

    @PostMapping("/blocked-dates")
    public ResponseEntity<DoctorBlockedDate> blockDate(Authentication auth,
                                                       @Valid @RequestBody BlockDateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.blockDate(auth.getName(), request));
    }

    @DeleteMapping("/blocked-dates/{id}")
    public ResponseEntity<Void> unblockDate(Authentication auth, @PathVariable Long id) {
        doctorService.unblockDate(auth.getName(), id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/leaves")
    public ResponseEntity<List<LeaveRequestDto>> getLeaves(Authentication auth) {
        return ResponseEntity.ok(doctorService.getLeaves(auth.getName()));
    }

    @PostMapping("/leaves")
    public ResponseEntity<LeaveRequestDto> submitLeave(Authentication auth,
                                                       @Valid @RequestBody LeaveRequestCreate request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.submitLeaveRequest(auth.getName(), request));
    }

    @PatchMapping("/leaves/{id}/cancel")
    public ResponseEntity<LeaveRequestDto> cancelLeave(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(doctorService.cancelLeave(auth.getName(), id));
    }

    @GetMapping("/appointments")
    public ResponseEntity<Page<AppointmentDto>> getAppointments(
            Authentication auth,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(doctorService.getAppointments(auth.getName(), status, date, search, page, size));
    }

    @GetMapping("/appointments/{id}")
    public ResponseEntity<AppointmentDto> getAppointmentById(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getAppointmentById(auth.getName(), id));
    }

    @PostMapping("/consultations")
    public ResponseEntity<MedicalRecordDto> saveConsultation(Authentication auth,
                                                             @Valid @RequestBody ConsultationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.saveConsultation(auth.getName(), request));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<List<PrescriptionDto>> getPrescriptions(Authentication auth) {
        return ResponseEntity.ok(doctorService.getMyPrescriptions(auth.getName()));
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<PrescriptionDto> createPrescription(Authentication auth,
                                                              @Valid @RequestBody CreatePrescriptionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(doctorService.createPrescription(auth.getName(), request));
    }

    @PutMapping("/prescriptions/{id}/amend")
    public ResponseEntity<PrescriptionDto> amendPrescription(Authentication auth,
                                                             @PathVariable Long id,
                                                             @Valid @RequestBody AmendPrescriptionRequest request) {
        return ResponseEntity.ok(doctorService.amendPrescription(auth.getName(), id, request));
    }

    @GetMapping("/patients/{id}/history")
    public ResponseEntity<Map<String, Object>> getPatientHistory(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(doctorService.getAuthorizedPatientHistory(auth.getName(), id));
    }
}
