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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorWorkingHoursRepository workingHoursRepository;
    private final DoctorBlockedDateRepository blockedDateRepository;
    private final DoctorLeaveRequestRepository leaveRequestRepository;
    private final LeavePolicyRepository leavePolicyRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final DtoMapper dtoMapper;

    public DoctorProfile getDoctorByEmail(String email) {
        return doctorProfileRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
    }

    public Map<String, Object> getDashboard(String email) {
        DoctorProfile doctor = getDoctorByEmail(email);
        List<Appointment> all = appointmentRepository.findByDoctorIdOrderByAppointmentDateAscStartTimeAsc(doctor.getId());
        LocalDate today = LocalDate.now();

        List<AppointmentDto> todayAppts = all.stream()
                .filter(a -> a.getAppointmentDate().equals(today) && a.getStatus() != AppointmentStatus.CANCELLED)
                .map(dtoMapper::toAppointmentDto)
                .collect(Collectors.toList());

        List<AppointmentDto> upcomingAppts = all.stream()
                .filter(a -> !a.getAppointmentDate().isBefore(today)
                        && (a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.CONFIRMED || a.getStatus() == AppointmentStatus.RESCHEDULED))
                .map(dtoMapper::toAppointmentDto)
                .collect(Collectors.toList());

        long completedVisits = all.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long pendingLeaves = leaveRequestRepository.countByDoctorIdAndStatus(doctor.getId(), LeaveStatus.PENDING);
        long totalPatientsSeen = appointmentRepository.findDistinctPatientIdsByDoctorId(doctor.getId()).size();

        AppointmentDto nextAppointment = upcomingAppts.isEmpty() ? null : upcomingAppts.get(0);

        // Weekly consultation stats (last 7 days)
        List<Map<String, Object>> weeklyStats = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            long count = all.stream()
                    .filter(a -> a.getAppointmentDate().equals(d) && a.getStatus() != AppointmentStatus.CANCELLED)
                    .count();
            weeklyStats.add(Map.of(
                    "date", d.toString(),
                    "day", d.getDayOfWeek().name().substring(0, 3),
                    "appointments", count
            ));
        }

        Map<String, Object> res = new HashMap<>();
        res.put("profile", dtoMapper.toDoctorDto(doctor));
        res.put("todayAppointmentsCount", todayAppts.size());
        res.put("upcomingAppointmentsCount", upcomingAppts.size());
        res.put("completedVisits", completedVisits);
        res.put("pendingLeaveRequests", pendingLeaves);
        res.put("totalPatientsSeen", totalPatientsSeen);
        res.put("todayAppointments", todayAppts);
        res.put("nextAppointment", nextAppointment);
        res.put("weeklyStats", weeklyStats);
        return res;
    }

    @Transactional
    public DoctorSummaryDto updateProfile(String email, UpdateDoctorProfileRequest req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        User user = doctor.getUser();
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone().trim());
        if (req.getProfileImage() != null) {
            user.setProfileImage(req.getProfileImage());
        }
        doctor.setQualification(req.getQualification().trim());
        doctor.setSpecialization(req.getSpecialization().trim());
        doctor.setExperienceYears(req.getExperienceYears());
        doctor.setBio(req.getBio());
        doctorProfileRepository.save(doctor);
        return dtoMapper.toDoctorDto(doctor);
    }

    public List<WorkingHoursDto> getWorkingHours(String email) {
        DoctorProfile doctor = getDoctorByEmail(email);
        return workingHoursRepository.findByDoctorIdOrderByIdAsc(doctor.getId())
                .stream().map(dtoMapper::toWorkingHoursDto).collect(Collectors.toList());
    }

    @Transactional
    public List<WorkingHoursDto> updateWorkingHours(String email, List<WorkingHoursUpdateItem> items) {
        DoctorProfile doctor = getDoctorByEmail(email);
        for (WorkingHoursUpdateItem item : items) {
            LocalTime start = LocalTime.parse(item.getStartTime());
            LocalTime end = LocalTime.parse(item.getEndTime());
            if (!end.isAfter(start)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be after start time for " + item.getDayOfWeek());
            }
            DoctorWorkingHours wh = workingHoursRepository
                    .findByDoctorIdAndDayOfWeekIgnoreCase(doctor.getId(), item.getDayOfWeek())
                    .orElseGet(() -> DoctorWorkingHours.builder().doctor(doctor).dayOfWeek(item.getDayOfWeek().toUpperCase()).build());

            wh.setStartTime(start);
            wh.setEndTime(end);
            wh.setBreakStart(item.getBreakStart() != null && !item.getBreakStart().isBlank() ? LocalTime.parse(item.getBreakStart()) : null);
            wh.setBreakEnd(item.getBreakEnd() != null && !item.getBreakEnd().isBlank() ? LocalTime.parse(item.getBreakEnd()) : null);
            wh.setSlotDurationMinutes(item.getSlotDurationMinutes() != null ? item.getSlotDurationMinutes() : 30);
            wh.setActive(item.getActive() != null ? item.getActive() : true);
            workingHoursRepository.save(wh);
        }
        return getWorkingHours(email);
    }

    public List<DoctorBlockedDate> getBlockedDates(String email) {
        DoctorProfile doctor = getDoctorByEmail(email);
        return blockedDateRepository.findByDoctorIdOrderByBlockedDateAsc(doctor.getId());
    }

    @Transactional
    public DoctorBlockedDate blockDate(String email, BlockDateRequest req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        if (req.getBlockedDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot block a past date");
        }
        if (blockedDateRepository.existsByDoctorIdAndBlockedDate(doctor.getId(), req.getBlockedDate())) {
            throw new ConflictException("Date is already blocked");
        }
        DoctorBlockedDate blocked = DoctorBlockedDate.builder()
                .doctor(doctor)
                .blockedDate(req.getBlockedDate())
                .reason(req.getReason())
                .build();
        return blockedDateRepository.save(blocked);
    }

    @Transactional
    public void unblockDate(String email, Long blockedDateId) {
        DoctorProfile doctor = getDoctorByEmail(email);
        DoctorBlockedDate bd = blockedDateRepository.findById(blockedDateId)
                .orElseThrow(() -> new ResourceNotFoundException("Blocked date not found"));
        if (!bd.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        blockedDateRepository.delete(bd);
    }

    @Transactional
    public LeaveRequestDto submitLeaveRequest(String email, LeaveRequestCreate req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End date cannot be before start date");
        }
        if (req.getStartDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot apply for leave in the past");
        }

        int durationDays = (int) ChronoUnit.DAYS.between(req.getStartDate(), req.getEndDate()) + 1;
        LeavePolicy policy = leavePolicyRepository.findAll().stream().findFirst().orElse(new LeavePolicy());

        if (durationDays > policy.getMaxConsecutiveDays()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Leave duration (" + durationDays + " days) exceeds maximum consecutive leave limit of " + policy.getMaxConsecutiveDays() + " days");
        }

        long noticeDays = ChronoUnit.DAYS.between(LocalDate.now(), req.getStartDate());
        if (req.getLeaveType() != LeaveType.EMERGENCY && noticeDays < policy.getMinNoticeDays()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Non-emergency leave requires at least " + policy.getMinNoticeDays() + " days advance notice");
        }

        // Check monthly & yearly limits
        List<DoctorLeaveRequest> existingLeaves = leaveRequestRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId());
        int monthDays = existingLeaves.stream()
                .filter(l -> (l.getStatus() == LeaveStatus.APPROVED || l.getStatus() == LeaveStatus.PENDING)
                        && l.getStartDate().getMonth() == req.getStartDate().getMonth()
                        && l.getStartDate().getYear() == req.getStartDate().getYear())
                .mapToInt(DoctorLeaveRequest::getDurationDays).sum();
        if (monthDays + durationDays > policy.getMaxDaysPerMonth()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Request exceeds monthly leave limit of " + policy.getMaxDaysPerMonth() + " days");
        }

        int yearDays = existingLeaves.stream()
                .filter(l -> (l.getStatus() == LeaveStatus.APPROVED || l.getStatus() == LeaveStatus.PENDING)
                        && l.getStartDate().getYear() == req.getStartDate().getYear())
                .mapToInt(DoctorLeaveRequest::getDurationDays).sum();
        if (yearDays + durationDays > policy.getMaxDaysPerYear()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Request exceeds annual leave limit of " + policy.getMaxDaysPerYear() + " days");
        }

        // Check overlapping leaves
        List<DoctorLeaveRequest> overlaps = leaveRequestRepository.findOverlappingLeaves(
                doctor.getId(), List.of(LeaveStatus.PENDING, LeaveStatus.APPROVED), req.getStartDate(), req.getEndDate());
        if (!overlaps.isEmpty()) {
            throw new ConflictException("Leave dates overlap with an existing pending or approved leave request");
        }

        DoctorLeaveRequest leave = DoctorLeaveRequest.builder()
                .doctor(doctor)
                .leaveType(req.getLeaveType())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .durationDays(durationDays)
                .reason(req.getReason().trim())
                .supportingDocUrl(req.getSupportingDocUrl())
                .status(LeaveStatus.PENDING)
                .build();
        leave = leaveRequestRepository.save(leave);

        notificationService.notifyAdmins(
                "New Doctor Leave Request",
                doctor.getUser().getFullName() + " (" + doctor.getDepartment().getName() + ") requested " + durationDays + " day(s) leave from " + req.getStartDate() + ".",
                NotificationType.LEAVE_REQUESTED,
                "LeaveRequest",
                leave.getId()
        );
        auditLogService.log(doctor.getUser(), "LEAVE_REQUESTED", "DoctorLeaveRequest", leave.getId(),
                "Submitted leave " + req.getStartDate() + " to " + req.getEndDate());

        return dtoMapper.toLeaveDto(leave);
    }

    public List<LeaveRequestDto> getLeaves(String email) {
        DoctorProfile doctor = getDoctorByEmail(email);
        return leaveRequestRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(dtoMapper::toLeaveDto).collect(Collectors.toList());
    }

    @Transactional
    public LeaveRequestDto cancelLeave(String email, Long leaveId) {
        DoctorProfile doctor = getDoctorByEmail(email);
        DoctorLeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));
        if (!leave.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending leave requests can be cancelled");
        }
        leave.setStatus(LeaveStatus.CANCELLED);
        leave = leaveRequestRepository.save(leave);
        return dtoMapper.toLeaveDto(leave);
    }

    public Page<AppointmentDto> getAppointments(String email, AppointmentStatus status, LocalDate date, String search, int page, int size) {
        DoctorProfile doctor = getDoctorByEmail(email);
        return appointmentRepository.findDoctorAppointments(
                doctor.getId(),
                status,
                date,
                search != null && !search.isBlank() ? search : null,
                PageRequest.of(page, size, Sort.by("appointmentDate").descending().and(Sort.by("startTime").ascending()))
        ).map(dtoMapper::toAppointmentDto);
    }

    public AppointmentDto getAppointmentById(String email, Long id) {
        DoctorProfile doctor = getDoctorByEmail(email);
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (!a.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not assigned to this appointment");
        }
        return dtoMapper.toAppointmentDto(a);
    }

    @Transactional
    public MedicalRecordDto saveConsultation(String email, ConsultationRequest req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        Appointment appointment = appointmentRepository.findById(req.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not authorized for this consultation");
        }

        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointment.getId())
                .orElseGet(() -> MedicalRecord.builder()
                        .appointment(appointment)
                        .patient(appointment.getPatient())
                        .doctor(doctor)
                        .build());

        record.setDiagnosis(req.getDiagnosis().trim());
        record.setSymptoms(req.getSymptoms());
        record.setClinicalNotes(req.getClinicalNotes());
        record.setTreatmentRecommendations(req.getTreatmentRecommendations());
        record.setVitalsSummary(req.getVitalsSummary());
        record = medicalRecordRepository.save(record);

        if (req.isMarkCompleted()) {
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointmentRepository.save(appointment);
        }

        auditLogService.log(doctor.getUser(), "CONSULTATION_RECORDED", "MedicalRecord", record.getId(),
                "Recorded consultation for appointment " + appointment.getAppointmentCode());
        return dtoMapper.toMedicalRecordDto(record);
    }

    @Transactional
    public PrescriptionDto createPrescription(String email, CreatePrescriptionRequest req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        Appointment appointment = appointmentRepository.findById(req.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the assigned doctor can issue a prescription");
        }

        PrescriptionStatus status = req.getStatus() != null ? req.getStatus() : PrescriptionStatus.ISSUED;
        Prescription rx = Prescription.builder()
                .prescriptionCode("RX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .appointment(appointment)
                .patient(appointment.getPatient())
                .doctor(doctor)
                .diagnosis(req.getDiagnosis().trim())
                .followUpDate(req.getFollowUpDate())
                .additionalAdvice(req.getAdditionalAdvice())
                .status(status)
                .issuedAt(status == PrescriptionStatus.ISSUED ? LocalDateTime.now() : null)
                .build();

        for (MedicineItemRequest m : req.getMedicines()) {
            rx.getMedicines().add(PrescriptionMedicine.builder()
                    .prescription(rx)
                    .medicineName(m.getMedicineName().trim())
                    .dosage(m.getDosage().trim())
                    .frequency(m.getFrequency().trim())
                    .duration(m.getDuration().trim())
                    .route(m.getRoute() != null ? m.getRoute() : "Oral")
                    .instructions(m.getInstructions())
                    .build());
        }
        rx = prescriptionRepository.save(rx);

        if (status == PrescriptionStatus.ISSUED) {
            notificationService.notifyUser(
                    appointment.getPatient().getUser(),
                    "New Prescription Issued",
                    "Dr. " + doctor.getUser().getFullName() + " issued prescription " + rx.getPrescriptionCode() + " for your visit.",
                    NotificationType.PRESCRIPTION_ISSUED,
                    "Prescription",
                    rx.getId()
            );
        }
        auditLogService.log(doctor.getUser(), "PRESCRIPTION_CREATED", "Prescription", rx.getId(),
                "Created prescription " + rx.getPrescriptionCode() + " with status " + status);
        return dtoMapper.toPrescriptionDto(rx);
    }

    @Transactional
    public PrescriptionDto amendPrescription(String email, Long prescriptionId, AmendPrescriptionRequest req) {
        DoctorProfile doctor = getDoctorByEmail(email);
        Prescription rx = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found"));
        if (!rx.getDoctor().getId().equals(doctor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        rx.setDiagnosis(req.getDiagnosis().trim());
        rx.setFollowUpDate(req.getFollowUpDate());
        rx.setAdditionalAdvice(req.getAdditionalAdvice());
        rx.setAmendmentReason(req.getAmendmentReason().trim());
        rx.setStatus(PrescriptionStatus.AMENDED);
        rx.getMedicines().clear();
        for (MedicineItemRequest m : req.getMedicines()) {
            rx.getMedicines().add(PrescriptionMedicine.builder()
                    .prescription(rx)
                    .medicineName(m.getMedicineName().trim())
                    .dosage(m.getDosage().trim())
                    .frequency(m.getFrequency().trim())
                    .duration(m.getDuration().trim())
                    .route(m.getRoute() != null ? m.getRoute() : "Oral")
                    .instructions(m.getInstructions())
                    .build());
        }
        rx = prescriptionRepository.save(rx);
        auditLogService.log(doctor.getUser(), "PRESCRIPTION_AMENDED", "Prescription", rx.getId(), req.getAmendmentReason());
        return dtoMapper.toPrescriptionDto(rx);
    }

    public List<PrescriptionDto> getMyPrescriptions(String email) {
        DoctorProfile doctor = getDoctorByEmail(email);
        return prescriptionRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(dtoMapper::toPrescriptionDto).collect(Collectors.toList());
    }

    public Map<String, Object> getAuthorizedPatientHistory(String email, Long patientId) {
        DoctorProfile doctor = getDoctorByEmail(email);
        if (!appointmentRepository.existsByDoctorIdAndPatientId(doctor.getId(), patientId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have an authorized clinical relationship with this patient");
        }
        PatientProfile patient = patientProfileRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        List<MedicalRecordDto> records = medicalRecordRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream().map(dtoMapper::toMedicalRecordDto).collect(Collectors.toList());
        List<PrescriptionDto> prescriptions = prescriptionRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream().map(dtoMapper::toPrescriptionDto).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("patient", dtoMapper.toPatientDto(patient));
        res.put("medicalRecords", records);
        res.put("prescriptions", prescriptions);
        return res;
    }
}
