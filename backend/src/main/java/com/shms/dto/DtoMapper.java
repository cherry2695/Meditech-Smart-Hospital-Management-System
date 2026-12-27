package com.shms.dto;

import com.shms.dto.HospitalDtos.*;
import com.shms.entity.*;
import com.shms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class DtoMapper {

    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorWorkingHoursRepository workingHoursRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final InvoiceRepository invoiceRepository;

    public DepartmentDto toDepartmentDto(Department d) {
        return DepartmentDto.builder()
                .id(d.getId())
                .name(d.getName())
                .code(d.getCode())
                .description(d.getDescription())
                .iconName(d.getIconName())
                .treatmentsSummary(d.getTreatmentsSummary())
                .active(d.getActive())
                .doctorCount(doctorProfileRepository.countByDepartmentIdAndActiveTrue(d.getId()))
                .build();
    }

    public WorkingHoursDto toWorkingHoursDto(DoctorWorkingHours wh) {
        return WorkingHoursDto.builder()
                .id(wh.getId())
                .dayOfWeek(wh.getDayOfWeek())
                .startTime(wh.getStartTime().toString())
                .endTime(wh.getEndTime().toString())
                .breakStart(wh.getBreakStart() != null ? wh.getBreakStart().toString() : null)
                .breakEnd(wh.getBreakEnd() != null ? wh.getBreakEnd().toString() : null)
                .slotDurationMinutes(wh.getSlotDurationMinutes())
                .active(wh.getActive())
                .build();
    }

    public DoctorSummaryDto toDoctorDto(DoctorProfile d) {
        List<WorkingHoursDto> wh = workingHoursRepository.findByDoctorIdOrderByIdAsc(d.getId())
                .stream().map(this::toWorkingHoursDto).collect(Collectors.toList());
        return DoctorSummaryDto.builder()
                .id(d.getId())
                .userId(d.getUser().getId())
                .doctorCode(d.getDoctorCode())
                .fullName(d.getUser().getFullName())
                .email(d.getUser().getEmail())
                .phone(d.getUser().getPhone())
                .profileImage(d.getUser().getProfileImage())
                .departmentId(d.getDepartment().getId())
                .departmentName(d.getDepartment().getName())
                .qualification(d.getQualification())
                .specialization(d.getSpecialization())
                .experienceYears(d.getExperienceYears())
                .consultationFee(d.getConsultationFee())
                .bio(d.getBio())
                .slotDurationMinutes(d.getSlotDurationMinutes())
                .maxDailyPatients(d.getMaxDailyPatients())
                .rating(d.getRating())
                .totalReviews(d.getTotalReviews())
                .active(d.getActive() && Boolean.TRUE.equals(d.getUser().getActive()))
                .workingHours(wh)
                .build();
    }

    public PatientSummaryDto toPatientDto(PatientProfile p) {
        return PatientSummaryDto.builder()
                .id(p.getId())
                .userId(p.getUser().getId())
                .patientCode(p.getPatientCode())
                .fullName(p.getUser().getFullName())
                .email(p.getUser().getEmail())
                .phone(p.getUser().getPhone())
                .profileImage(p.getUser().getProfileImage())
                .dateOfBirth(p.getDateOfBirth())
                .gender(p.getGender())
                .bloodGroup(p.getBloodGroup())
                .address(p.getAddress())
                .emergencyContact(p.getEmergencyContact())
                .allergies(p.getAllergies())
                .medicalHistorySummary(p.getMedicalHistorySummary())
                .active(p.getUser().getActive())
                .appointmentCount(appointmentRepository.countByPatientId(p.getId()))
                .build();
    }

    public AppointmentDto toAppointmentDto(Appointment a) {
        return AppointmentDto.builder()
                .id(a.getId())
                .appointmentCode(a.getAppointmentCode())
                .patientId(a.getPatient().getId())
                .patientName(a.getPatient().getUser().getFullName())
                .patientCode(a.getPatient().getPatientCode())
                .patientPhone(a.getPatient().getUser().getPhone())
                .patientBloodGroup(a.getPatient().getBloodGroup())
                .doctorId(a.getDoctor().getId())
                .doctorName(a.getDoctor().getUser().getFullName())
                .doctorSpecialization(a.getDoctor().getSpecialization())
                .doctorImage(a.getDoctor().getUser().getProfileImage())
                .departmentId(a.getDepartment().getId())
                .departmentName(a.getDepartment().getName())
                .appointmentDate(a.getAppointmentDate())
                .startTime(a.getStartTime().toString())
                .endTime(a.getEndTime().toString())
                .reason(a.getReason())
                .consultationFee(a.getConsultationFee())
                .status(a.getStatus())
                .paymentStatus(a.getPaymentStatus())
                .createdAt(a.getCreatedAt())
                .hasMedicalRecord(medicalRecordRepository.findByAppointmentId(a.getId()).isPresent())
                .hasPrescription(!prescriptionRepository.findByAppointmentId(a.getId()).isEmpty())
                .build();
    }

    public LeaveRequestDto toLeaveDto(DoctorLeaveRequest l) {
        long conflicts = appointmentRepository.findConflictingAppointmentsForLeave(
                l.getDoctor().getId(), l.getStartDate(), l.getEndDate()).size();
        return LeaveRequestDto.builder()
                .id(l.getId())
                .doctorId(l.getDoctor().getId())
                .doctorName(l.getDoctor().getUser().getFullName())
                .departmentName(l.getDoctor().getDepartment().getName())
                .leaveType(l.getLeaveType())
                .startDate(l.getStartDate())
                .endDate(l.getEndDate())
                .durationDays(l.getDurationDays())
                .reason(l.getReason())
                .supportingDocUrl(l.getSupportingDocUrl())
                .status(l.getStatus())
                .adminNotes(l.getAdminNotes())
                .rejectionReason(l.getRejectionReason())
                .createdAt(l.getCreatedAt())
                .reviewedAt(l.getReviewedAt())
                .conflictingAppointmentsCount(conflicts)
                .build();
    }

    public MedicalRecordDto toMedicalRecordDto(MedicalRecord mr) {
        return MedicalRecordDto.builder()
                .id(mr.getId())
                .appointmentId(mr.getAppointment().getId())
                .appointmentCode(mr.getAppointment().getAppointmentCode())
                .visitDate(mr.getAppointment().getAppointmentDate())
                .patientId(mr.getPatient().getId())
                .patientName(mr.getPatient().getUser().getFullName())
                .doctorId(mr.getDoctor().getId())
                .doctorName(mr.getDoctor().getUser().getFullName())
                .departmentName(mr.getAppointment().getDepartment().getName())
                .diagnosis(mr.getDiagnosis())
                .symptoms(mr.getSymptoms())
                .clinicalNotes(mr.getClinicalNotes())
                .treatmentRecommendations(mr.getTreatmentRecommendations())
                .vitalsSummary(mr.getVitalsSummary())
                .createdAt(mr.getCreatedAt())
                .build();
    }

    public PrescriptionDto toPrescriptionDto(Prescription p) {
        List<MedicineItemRequest> meds = p.getMedicines().stream().map(m -> {
            MedicineItemRequest item = new MedicineItemRequest();
            item.setMedicineName(m.getMedicineName());
            item.setDosage(m.getDosage());
            item.setFrequency(m.getFrequency());
            item.setDuration(m.getDuration());
            item.setRoute(m.getRoute());
            item.setInstructions(m.getInstructions());
            return item;
        }).collect(Collectors.toList());

        return PrescriptionDto.builder()
                .id(p.getId())
                .prescriptionCode(p.getPrescriptionCode())
                .appointmentId(p.getAppointment().getId())
                .appointmentCode(p.getAppointment().getAppointmentCode())
                .visitDate(p.getAppointment().getAppointmentDate())
                .patientId(p.getPatient().getId())
                .patientName(p.getPatient().getUser().getFullName())
                .patientCode(p.getPatient().getPatientCode())
                .doctorId(p.getDoctor().getId())
                .doctorName(p.getDoctor().getUser().getFullName())
                .doctorQualification(p.getDoctor().getQualification())
                .departmentName(p.getAppointment().getDepartment().getName())
                .diagnosis(p.getDiagnosis())
                .followUpDate(p.getFollowUpDate())
                .additionalAdvice(p.getAdditionalAdvice())
                .status(p.getStatus())
                .amendmentReason(p.getAmendmentReason())
                .issuedAt(p.getIssuedAt())
                .medicines(meds)
                .build();
    }

    public PaymentDto toPaymentDto(Payment p) {
        String invNo = invoiceRepository.findByPaymentId(p.getId())
                .map(Invoice::getInvoiceNumber)
                .orElse(null);
        return PaymentDto.builder()
                .id(p.getId())
                .transactionId(p.getTransactionId())
                .appointmentId(p.getAppointment().getId())
                .appointmentCode(p.getAppointment().getAppointmentCode())
                .doctorName(p.getAppointment().getDoctor().getUser().getFullName())
                .departmentName(p.getAppointment().getDepartment().getName())
                .appointmentDate(p.getAppointment().getAppointmentDate())
                .amount(p.getAmount())
                .paymentMethod(p.getPaymentMethod())
                .status(p.getStatus())
                .simulatedGatewayRef(p.getSimulatedGatewayRef())
                .paidAt(p.getPaidAt())
                .invoiceNumber(invNo)
                .build();
    }

    public NotificationDto toNotificationDto(Notification n) {
        return NotificationDto.builder()
                .id(n.getId())
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .referenceType(n.getReferenceType())
                .referenceId(n.getReferenceId())
                .isRead(n.getIsRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
