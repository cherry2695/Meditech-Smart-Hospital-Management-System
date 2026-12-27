package com.shms.controller;

import com.shms.dto.HospitalDtos.*;
import com.shms.entity.LeavePolicy;
import com.shms.enums.AppointmentStatus;
import com.shms.enums.LeaveStatus;
import com.shms.service.AdminService;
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
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping({"/dashboard", "/analytics", "/reports"})
    public ResponseEntity<Map<String, Object>> getDashboardAndAnalytics(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long doctorId) {
        return ResponseEntity.ok(adminService.getDashboardAndAnalytics(startDate, endDate, departmentId, doctorId));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorSummaryDto>> getDoctors() {
        return ResponseEntity.ok(adminService.getAllDoctors());
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorSummaryDto> createDoctor(Authentication auth,
                                                         @Valid @RequestBody CreateDoctorAdminRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createDoctor(auth.getName(), request));
    }

    @PutMapping("/doctors/{id}")
    public ResponseEntity<DoctorSummaryDto> updateDoctor(@PathVariable Long id,
                                                         @Valid @RequestBody UpdateDoctorAdminRequest request) {
        return ResponseEntity.ok(adminService.updateDoctor(id, request));
    }

    @PatchMapping("/doctors/{id}/status")
    public ResponseEntity<DoctorSummaryDto> toggleDoctorStatus(@PathVariable Long id,
                                                               @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(adminService.toggleDoctorStatus(id, Boolean.TRUE.equals(body.get("active"))));
    }

    @PostMapping("/doctors/{id}/reset-password")
    public ResponseEntity<Map<String, String>> resetDoctorPassword(@PathVariable Long id,
                                                                   @RequestBody Map<String, String> body) {
        adminService.resetDoctorPassword(id, body.getOrDefault("newPassword", "Doctor@123"));
        return ResponseEntity.ok(Map.of("message", "Doctor password reset successfully"));
    }

    @GetMapping("/patients")
    public ResponseEntity<Page<PatientSummaryDto>> getPatients(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getPatients(search, page, size));
    }

    @PatchMapping("/patients/{id}/status")
    public ResponseEntity<PatientSummaryDto> togglePatientStatus(@PathVariable Long id,
                                                                 @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(adminService.togglePatientStatus(id, Boolean.TRUE.equals(body.get("active"))));
    }

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDto>> getDepartments() {
        return ResponseEntity.ok(adminService.getAllDepartments());
    }

    @PostMapping("/departments")
    public ResponseEntity<DepartmentDto> createDepartment(@Valid @RequestBody DepartmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createDepartment(request));
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<DepartmentDto> updateDepartment(@PathVariable Long id,
                                                          @Valid @RequestBody DepartmentRequest request) {
        return ResponseEntity.ok(adminService.updateDepartment(id, request));
    }

    @GetMapping("/leaves")
    public ResponseEntity<Page<LeaveRequestDto>> getLeaves(
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getLeaveRequests(status, page, size));
    }

    @GetMapping("/leave-policy")
    public ResponseEntity<LeavePolicy> getLeavePolicy() {
        return ResponseEntity.ok(adminService.getLeavePolicy());
    }

    @PutMapping("/leave-policy")
    public ResponseEntity<LeavePolicy> updateLeavePolicy(@RequestBody LeavePolicy policy) {
        return ResponseEntity.ok(adminService.updateLeavePolicy(policy));
    }

    @PatchMapping("/leaves/{id}/approve")
    public ResponseEntity<Map<String, Object>> approveLeave(Authentication auth,
                                                            @PathVariable Long id,
                                                            @RequestBody(required = false) LeaveReviewRequest request) {
        return ResponseEntity.ok(adminService.approveLeave(auth.getName(), id, request));
    }

    @PatchMapping("/leaves/{id}/reject")
    public ResponseEntity<LeaveRequestDto> rejectLeave(Authentication auth,
                                                       @PathVariable Long id,
                                                       @RequestBody(required = false) LeaveReviewRequest request) {
        return ResponseEntity.ok(adminService.rejectLeave(auth.getName(), id, request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<Page<AppointmentDto>> getAppointments(
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getAppointments(status, departmentId, doctorId, startDate, endDate, search, page, size));
    }

    @PatchMapping("/appointments/{id}/reschedule")
    public ResponseEntity<AppointmentDto> rescheduleAppointment(Authentication auth,
                                                                @PathVariable Long id,
                                                                @Valid @RequestBody RescheduleAppointmentRequest request) {
        return ResponseEntity.ok(adminService.rescheduleAppointment(auth.getName(), id, request));
    }
}
