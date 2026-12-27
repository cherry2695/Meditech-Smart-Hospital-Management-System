package com.shms.service;

import com.shms.dto.DtoMapper;
import com.shms.dto.HospitalDtos.*;
import com.shms.entity.*;
import com.shms.enums.*;
import com.shms.exception.ApiException;
import com.shms.exception.ConflictException;
import com.shms.exception.ResourceNotFoundException;
import com.shms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorWorkingHoursRepository workingHoursRepository;
    private final DoctorLeaveRequestRepository leaveRequestRepository;
    private final LeavePolicyRepository leavePolicyRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentRescheduleHistoryRepository rescheduleHistoryRepository;
    private final PaymentRepository paymentRepository;
    private final SlotGenerationService slotGenerationService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper dtoMapper;

    public Map<String, Object> getDashboardAndAnalytics(LocalDate startDate, LocalDate endDate, Long departmentId, Long doctorId) {
        List<Appointment> allAppointments = appointmentRepository.findAll();
        List<Appointment> filtered = allAppointments.stream()
                .filter(a -> startDate == null || !a.getAppointmentDate().isBefore(startDate))
                .filter(a -> endDate == null || !a.getAppointmentDate().isAfter(endDate))
                .filter(a -> departmentId == null || a.getDepartment().getId().equals(departmentId))
                .filter(a -> doctorId == null || a.getDoctor().getId().equals(doctorId))
                .collect(Collectors.toList());

        LocalDate today = LocalDate.now();
        long totalPatients = patientProfileRepository.count();
        long totalDoctors = doctorProfileRepository.countByActiveTrue();
        long totalDepartments = departmentRepository.count();
        long totalAppointments = filtered.size();
        long todayAppointments = filtered.stream().filter(a -> a.getAppointmentDate().equals(today)).count();
        long completedAppointments = filtered.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long pendingAppointments = filtered.stream().filter(a -> a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.CONFIRMED).count();
        long cancelledAppointments = filtered.stream().filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count();
        long pendingLeaves = leaveRequestRepository.countByStatus(LeaveStatus.PENDING);
        long approvedLeaves = leaveRequestRepository.countByStatus(LeaveStatus.APPROVED);

        BigDecimal totalRevenue = paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;

        // Daily visits (last 14 days)
        List<Map<String, Object>> dailyVisits = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            long count = filtered.stream().filter(a -> a.getAppointmentDate().equals(d) && a.getStatus() != AppointmentStatus.CANCELLED).count();
            long completed = filtered.stream().filter(a -> a.getAppointmentDate().equals(d) && a.getStatus() == AppointmentStatus.COMPLETED).count();
            dailyVisits.add(Map.of("date", d.toString(), "total", count, "completed", completed));
        }

        // Department-wise visits & revenue
        Map<String, Long> deptCounts = filtered.stream()
                .collect(Collectors.groupingBy(a -> a.getDepartment().getName(), Collectors.counting()));
        List<Map<String, Object>> departmentStats = deptCounts.entrySet().stream()
                .map(e -> {
                    BigDecimal deptRev = filtered.stream()
                            .filter(a -> a.getDepartment().getName().equals(e.getKey()) && a.getPaymentStatus() == PaymentStatus.SUCCESS)
                            .map(Appointment::getConsultationFee)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    Map<String, Object> m = new HashMap<>();
                    m.put("department", e.getKey());
                    m.put("appointments", e.getValue());
                    m.put("revenue", deptRev);
                    return m;
                }).collect(Collectors.toList());

        // Doctor-wise visits
        Map<String, Long> doctorCounts = filtered.stream()
                .collect(Collectors.groupingBy(a -> a.getDoctor().getUser().getFullName(), Collectors.counting()));
        List<Map<String, Object>> doctorStats = doctorCounts.entrySet().stream()
                .map(e -> Map.<String, Object>of("doctor", e.getKey(), "appointments", e.getValue()))
                .collect(Collectors.toList());

        // Status distribution
        Map<String, Long> statusDist = filtered.stream()
                .collect(Collectors.groupingBy(a -> a.getStatus().name(), Collectors.counting()));
        List<Map<String, Object>> statusDistribution = statusDist.entrySet().stream()
                .map(e -> Map.<String, Object>of("status", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("totalPatients", totalPatients);
        res.put("totalDoctors", totalDoctors);
        res.put("totalDepartments", totalDepartments);
        res.put("totalAppointments", totalAppointments);
        res.put("todayAppointments", todayAppointments);
        res.put("completedAppointments", completedAppointments);
        res.put("pendingAppointments", pendingAppointments);
        res.put("cancelledAppointments", cancelledAppointments);
        res.put("pendingLeaves", pendingLeaves);
        res.put("approvedLeaves", approvedLeaves);
        res.put("totalRevenue", totalRevenue);
        res.put("dailyVisits", dailyVisits);
        res.put("departmentStats", departmentStats);
        res.put("doctorStats", doctorStats);
        res.put("statusDistribution", statusDistribution);
        return res;
    }

    public List<DoctorSummaryDto> getAllDoctors() {
        return doctorProfileRepository.findAll(Sort.by("id").ascending())
                .stream().map(dtoMapper::toDoctorDto).collect(Collectors.toList());
    }

    @Transactional
    public DoctorSummaryDto createDoctor(String adminEmail, CreateDoctorAdminRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("A user with this email already exists");
        }
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .fullName(req.getFullName().trim())
                .phone(req.getPhone().trim())
                .role(Role.ROLE_DOCTOR)
                .active(true)
                .profileImage(req.getProfileImage())
                .build();
        user = userRepository.save(user);

        DoctorProfile doctor = DoctorProfile.builder()
                .user(user)
                .department(dept)
                .doctorCode("DOC-" + String.format("%04d", user.getId() + 100))
                .qualification(req.getQualification().trim())
                .specialization(req.getSpecialization().trim())
                .experienceYears(req.getExperienceYears())
                .consultationFee(req.getConsultationFee())
                .bio(req.getBio())
                .slotDurationMinutes(req.getSlotDurationMinutes() != null ? req.getSlotDurationMinutes() : 30)
                .active(true)
                .build();
        doctor = doctorProfileRepository.save(doctor);

        // Seed default Mon-Fri working hours
        for (DayOfWeek day : List.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY)) {
            workingHoursRepository.save(DoctorWorkingHours.builder()
                    .doctor(doctor)
                    .dayOfWeek(day.name())
                    .startTime(LocalTime.of(9, 0))
                    .endTime(LocalTime.of(17, 0))
                    .breakStart(LocalTime.of(13, 0))
                    .breakEnd(LocalTime.of(14, 0))
                    .slotDurationMinutes(doctor.getSlotDurationMinutes())
                    .active(true)
                    .build());
        }

        User admin = userRepository.findByEmail(adminEmail).orElse(null);
        auditLogService.log(admin, "DOCTOR_CREATED", "DoctorProfile", doctor.getId(), "Created doctor " + email);
        return dtoMapper.toDoctorDto(doctor);
    }

    @Transactional
    public DoctorSummaryDto updateDoctor(Long id, UpdateDoctorAdminRequest req) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        User user = doctor.getUser();
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone().trim());
        if (req.getProfileImage() != null) user.setProfileImage(req.getProfileImage());

        doctor.setDepartment(dept);
        doctor.setQualification(req.getQualification().trim());
        doctor.setSpecialization(req.getSpecialization().trim());
        doctor.setExperienceYears(req.getExperienceYears());
        doctor.setConsultationFee(req.getConsultationFee());
        doctor.setBio(req.getBio());
        doctor = doctorProfileRepository.save(doctor);
        return dtoMapper.toDoctorDto(doctor);
    }

    @Transactional
    public DoctorSummaryDto toggleDoctorStatus(Long id, boolean active) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        doctor.setActive(active);
        doctor.getUser().setActive(active);
        doctor = doctorProfileRepository.save(doctor);
        return dtoMapper.toDoctorDto(doctor);
    }

    @Transactional
    public void resetDoctorPassword(Long id, String newPassword) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        doctor.getUser().setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(doctor.getUser());
    }

    public Page<PatientSummaryDto> getPatients(String search, int page, int size) {
        return patientProfileRepository.searchPatients(
                search != null && !search.isBlank() ? search : null,
                PageRequest.of(page, size, Sort.by("id").descending())
        ).map(dtoMapper::toPatientDto);
    }

    @Transactional
    public PatientSummaryDto togglePatientStatus(Long id, boolean active) {
        PatientProfile patient = patientProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        patient.getUser().setActive(active);
        userRepository.save(patient.getUser());
        return dtoMapper.toPatientDto(patient);
    }

    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAll(Sort.by("name").ascending())
                .stream().map(dtoMapper::toDepartmentDto).collect(Collectors.toList());
    }

    @Transactional
    public DepartmentDto createDepartment(DepartmentRequest req) {
        if (departmentRepository.existsByNameIgnoreCase(req.getName().trim()) ||
            departmentRepository.existsByCodeIgnoreCase(req.getCode().trim())) {
            throw new ConflictException("Department name or code already exists");
        }
        Department dept = Department.builder()
                .name(req.getName().trim())
                .code(req.getCode().trim().toUpperCase())
                .description(req.getDescription())
                .iconName(req.getIconName() != null ? req.getIconName() : "Stethoscope")
                .treatmentsSummary(req.getTreatmentsSummary())
                .active(req.getActive() != null ? req.getActive() : true)
                .build();
        dept = departmentRepository.save(dept);
        return dtoMapper.toDepartmentDto(dept);
    }

    @Transactional
    public DepartmentDto updateDepartment(Long id, DepartmentRequest req) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        dept.setName(req.getName().trim());
        dept.setCode(req.getCode().trim().toUpperCase());
        dept.setDescription(req.getDescription());
        if (req.getIconName() != null) dept.setIconName(req.getIconName());
        dept.setTreatmentsSummary(req.getTreatmentsSummary());
        if (req.getActive() != null) dept.setActive(req.getActive());
        dept = departmentRepository.save(dept);
        return dtoMapper.toDepartmentDto(dept);
    }

    public Page<LeaveRequestDto> getLeaveRequests(LeaveStatus status, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<DoctorLeaveRequest> leaves = status != null
                ? leaveRequestRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                : leaveRequestRepository.findAllByOrderByCreatedAtDesc(pageable);
        return leaves.map(dtoMapper::toLeaveDto);
    }

    public LeavePolicy getLeavePolicy() {
        return leavePolicyRepository.findAll().stream().findFirst().orElseGet(() -> leavePolicyRepository.save(new LeavePolicy()));
    }

    @Transactional
    public LeavePolicy updateLeavePolicy(LeavePolicy updated) {
        LeavePolicy policy = getLeavePolicy();
        policy.setMaxConsecutiveDays(updated.getMaxConsecutiveDays());
        policy.setMaxDaysPerMonth(updated.getMaxDaysPerMonth());
        policy.setMaxDaysPerYear(updated.getMaxDaysPerYear());
        policy.setMinNoticeDays(updated.getMinNoticeDays());
        policy.setMinDepartmentDoctors(updated.getMinDepartmentDoctors());
        policy.setRestrictedDatesJson(updated.getRestrictedDatesJson());
        return leavePolicyRepository.save(policy);
    }

    @Transactional
    public Map<String, Object> approveLeave(String adminEmail, Long leaveId, LeaveReviewRequest req) {
        DoctorLeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending leave requests can be approved");
        }

        User admin = userRepository.findByEmail(adminEmail).orElse(null);
        leave.setStatus(LeaveStatus.APPROVED);
        leave.setAdminNotes(req != null ? req.getAdminNotes() : null);
        leave.setReviewedBy(admin);
        leave.setReviewedAt(LocalDateTime.now());
        leave = leaveRequestRepository.save(leave);

        List<Appointment> conflicts = appointmentRepository.findConflictingAppointmentsForLeave(
                leave.getDoctor().getId(), leave.getStartDate(), leave.getEndDate());

        notificationService.notifyUser(
                leave.getDoctor().getUser(),
                "Leave Request Approved",
                "Your leave from " + leave.getStartDate() + " to " + leave.getEndDate() + " has been approved.",
                NotificationType.LEAVE_APPROVED,
                "LeaveRequest",
                leave.getId()
        );

        if (!conflicts.isEmpty()) {
            notificationService.notifyAdmins(
                    "Rescheduling Required for Approved Leave",
                    "Doctor " + leave.getDoctor().getUser().getFullName() + " has " + conflicts.size() + " appointment(s) requiring rescheduling.",
                    NotificationType.SCHEDULING_CONFLICT,
                    "LeaveRequest",
                    leave.getId()
            );
        }

        auditLogService.log(admin, "LEAVE_APPROVED", "DoctorLeaveRequest", leave.getId(),
                "Approved leave; conflicting appointments: " + conflicts.size());

        Map<String, Object> res = new HashMap<>();
        res.put("leave", dtoMapper.toLeaveDto(leave));
        res.put("conflictingAppointments", conflicts.stream().map(dtoMapper::toAppointmentDto).collect(Collectors.toList()));
        return res;
    }

    @Transactional
    public LeaveRequestDto rejectLeave(String adminEmail, Long leaveId, LeaveReviewRequest req) {
        DoctorLeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending leave requests can be rejected");
        }
        User admin = userRepository.findByEmail(adminEmail).orElse(null);
        leave.setStatus(LeaveStatus.REJECTED);
        leave.setRejectionReason(req != null && req.getRejectionReason() != null ? req.getRejectionReason() : "Operational requirements");
        leave.setAdminNotes(req != null ? req.getAdminNotes() : null);
        leave.setReviewedBy(admin);
        leave.setReviewedAt(LocalDateTime.now());
        leave = leaveRequestRepository.save(leave);

        notificationService.notifyUser(
                leave.getDoctor().getUser(),
                "Leave Request Rejected",
                "Your leave request (" + leave.getStartDate() + " to " + leave.getEndDate() + ") was rejected: " + leave.getRejectionReason(),
                NotificationType.LEAVE_REJECTED,
                "LeaveRequest",
                leave.getId()
        );
        auditLogService.log(admin, "LEAVE_REJECTED", "DoctorLeaveRequest", leave.getId(), leave.getRejectionReason());
        return dtoMapper.toLeaveDto(leave);
    }

    public Page<AppointmentDto> getAppointments(AppointmentStatus status, Long departmentId, Long doctorId,
                                              LocalDate startDate, LocalDate endDate, String search, int page, int size) {
        return appointmentRepository.searchAdminAppointments(
                status, departmentId, doctorId, startDate, endDate,
                search != null && !search.isBlank() ? search : null,
                PageRequest.of(page, size, Sort.by("appointmentDate").descending().and(Sort.by("startTime").ascending()))
        ).map(dtoMapper::toAppointmentDto);
    }

    @Transactional
    public AppointmentDto rescheduleAppointment(String adminEmail, Long appointmentId, RescheduleAppointmentRequest req) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        DoctorProfile targetDoctor = req.getNewDoctorId() != null
                ? doctorProfileRepository.findById(req.getNewDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Target doctor not found"))
                : appointment.getDoctor();

        if (req.getNewDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot reschedule to a past date");
        }

        LocalTime newStartTime = LocalTime.parse(req.getNewStartTime());
        List<SlotGenerationService.TimeSlotDto> slots = slotGenerationService.getSlotsForDoctorAndDate(targetDoctor, req.getNewDate());
        SlotGenerationService.TimeSlotDto matched = slots.stream()
                .filter(s -> LocalTime.parse(s.getStartTime()).equals(newStartTime) && s.isAvailable())
                .findFirst()
                .orElseThrow(() -> new ConflictException("Selected target slot is unavailable, outside working hours, or doctor is on leave"));

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        AppointmentRescheduleHistory history = AppointmentRescheduleHistory.builder()
                .appointment(appointment)
                .previousDoctorId(appointment.getDoctor().getId())
                .newDoctorId(targetDoctor.getId())
                .previousDate(appointment.getAppointmentDate())
                .newDate(req.getNewDate())
                .previousTime(appointment.getStartTime())
                .newTime(newStartTime)
                .reason(req.getReason())
                .rescheduledByUserId(admin.getId())
                .build();
        rescheduleHistoryRepository.save(history);

        appointment.setDoctor(targetDoctor);
        appointment.setDepartment(targetDoctor.getDepartment());
        appointment.setAppointmentDate(req.getNewDate());
        appointment.setStartTime(newStartTime);
        appointment.setEndTime(LocalTime.parse(matched.getEndTime()));
        appointment.setStatus(AppointmentStatus.RESCHEDULED);
        appointment = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                appointment.getPatient().getUser(),
                "Appointment Rescheduled",
                "Your appointment " + appointment.getAppointmentCode() + " has been rescheduled to " + req.getNewDate() + " at " + newStartTime + " with " + targetDoctor.getUser().getFullName() + ". Reason: " + req.getReason(),
                NotificationType.APPOINTMENT_RESCHEDULED,
                "Appointment",
                appointment.getId()
        );
        notificationService.notifyUser(
                targetDoctor.getUser(),
                "Appointment Rescheduled to Your Schedule",
                "Appointment " + appointment.getAppointmentCode() + " (" + appointment.getPatient().getUser().getFullName() + ") has been scheduled for " + req.getNewDate() + " at " + newStartTime + ".",
                NotificationType.APPOINTMENT_RESCHEDULED,
                "Appointment",
                appointment.getId()
        );
        auditLogService.log(admin, "APPOINTMENT_RESCHEDULED", "Appointment", appointment.getId(), req.getReason());
        return dtoMapper.toAppointmentDto(appointment);
    }
}
