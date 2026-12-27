package com.shms.dto;

import com.shms.enums.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class HospitalDtos {

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class DepartmentDto {
        private Long id;
        private String name;
        private String code;
        private String description;
        private String iconName;
        private String treatmentsSummary;
        private Boolean active;
        private long doctorCount;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class WorkingHoursDto {
        private Long id;
        private String dayOfWeek;
        private String startTime;
        private String endTime;
        private String breakStart;
        private String breakEnd;
        private Integer slotDurationMinutes;
        private Boolean active;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class DoctorSummaryDto {
        private Long id;
        private Long userId;
        private String doctorCode;
        private String fullName;
        private String email;
        private String phone;
        private String profileImage;
        private Long departmentId;
        private String departmentName;
        private String qualification;
        private String specialization;
        private Integer experienceYears;
        private BigDecimal consultationFee;
        private String bio;
        private Integer slotDurationMinutes;
        private Integer maxDailyPatients;
        private BigDecimal rating;
        private Integer totalReviews;
        private Boolean active;
        private List<WorkingHoursDto> workingHours;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class PatientSummaryDto {
        private Long id;
        private Long userId;
        private String patientCode;
        private String fullName;
        private String email;
        private String phone;
        private String profileImage;
        private LocalDate dateOfBirth;
        private String gender;
        private String bloodGroup;
        private String address;
        private String emergencyContact;
        private String allergies;
        private String medicalHistorySummary;
        private Boolean active;
        private long appointmentCount;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class AppointmentDto {
        private Long id;
        private String appointmentCode;
        private Long patientId;
        private String patientName;
        private String patientCode;
        private String patientPhone;
        private String patientBloodGroup;
        private Long doctorId;
        private String doctorName;
        private String doctorSpecialization;
        private String doctorImage;
        private Long departmentId;
        private String departmentName;
        private LocalDate appointmentDate;
        private String startTime;
        private String endTime;
        private String reason;
        private BigDecimal consultationFee;
        private AppointmentStatus status;
        private PaymentStatus paymentStatus;
        private LocalDateTime createdAt;
        private boolean hasMedicalRecord;
        private boolean hasPrescription;
    }

    @Data
    public static class BookAppointmentRequest {
        @NotNull(message = "Doctor is required")
        private Long doctorId;

        @NotNull(message = "Department is required")
        private Long departmentId;

        @NotNull(message = "Appointment date is required")
        private LocalDate appointmentDate;

        @NotBlank(message = "Start time is required")
        private String startTime;

        @NotBlank(message = "Reason for visit is required")
        private String reason;

        private String paymentMethod = "SIMULATED_CARD";
        private boolean payNow = true;
    }

    @Data
    public static class UpdatePatientProfileRequest {
        @NotBlank
        private String fullName;
        @NotBlank
        private String phone;
        private LocalDate dateOfBirth;
        private String gender;
        private String bloodGroup;
        private String address;
        private String emergencyContact;
        private String allergies;
        private String medicalHistorySummary;
    }

    @Data
    public static class UpdateDoctorProfileRequest {
        @NotBlank
        private String fullName;
        @NotBlank
        private String phone;
        private String profileImage;
        @NotBlank
        private String qualification;
        @NotBlank
        private String specialization;
        @Min(0)
        private Integer experienceYears;
        private String bio;
    }

    @Data
    public static class WorkingHoursUpdateItem {
        @NotBlank
        private String dayOfWeek;
        @NotBlank
        private String startTime;
        @NotBlank
        private String endTime;
        private String breakStart;
        private String breakEnd;
        @Min(10) @Max(120)
        private Integer slotDurationMinutes = 30;
        private Boolean active = true;
    }

    @Data
    public static class BlockDateRequest {
        @NotNull
        private LocalDate blockedDate;
        private String reason;
    }

    @Data
    public static class LeaveRequestCreate {
        @NotNull
        private LeaveType leaveType;
        @NotNull
        private LocalDate startDate;
        @NotNull
        private LocalDate endDate;
        @NotBlank
        private String reason;
        private String supportingDocUrl;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class LeaveRequestDto {
        private Long id;
        private Long doctorId;
        private String doctorName;
        private String departmentName;
        private LeaveType leaveType;
        private LocalDate startDate;
        private LocalDate endDate;
        private Integer durationDays;
        private String reason;
        private String supportingDocUrl;
        private LeaveStatus status;
        private String adminNotes;
        private String rejectionReason;
        private LocalDateTime createdAt;
        private LocalDateTime reviewedAt;
        private long conflictingAppointmentsCount;
    }

    @Data
    public static class LeaveReviewRequest {
        private String adminNotes;
        private String rejectionReason;
    }

    @Data
    public static class ConsultationRequest {
        @NotNull
        private Long appointmentId;
        @NotBlank
        private String diagnosis;
        private String symptoms;
        private String clinicalNotes;
        private String treatmentRecommendations;
        private String vitalsSummary;
        private boolean markCompleted = true;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class MedicalRecordDto {
        private Long id;
        private Long appointmentId;
        private String appointmentCode;
        private LocalDate visitDate;
        private Long patientId;
        private String patientName;
        private Long doctorId;
        private String doctorName;
        private String departmentName;
        private String diagnosis;
        private String symptoms;
        private String clinicalNotes;
        private String treatmentRecommendations;
        private String vitalsSummary;
        private LocalDateTime createdAt;
    }

    @Data
    public static class MedicineItemRequest {
        @NotBlank
        private String medicineName;
        @NotBlank
        private String dosage;
        @NotBlank
        private String frequency;
        @NotBlank
        private String duration;
        private String route = "Oral";
        private String instructions;
    }

    @Data
    public static class CreatePrescriptionRequest {
        @NotNull
        private Long appointmentId;
        @NotBlank
        private String diagnosis;
        private LocalDate followUpDate;
        private String additionalAdvice;
        private PrescriptionStatus status = PrescriptionStatus.ISSUED;
        @NotEmpty(message = "At least one medicine is required")
        private List<MedicineItemRequest> medicines;
    }

    @Data
    public static class AmendPrescriptionRequest {
        @NotBlank
        private String amendmentReason;
        @NotBlank
        private String diagnosis;
        private LocalDate followUpDate;
        private String additionalAdvice;
        @NotEmpty
        private List<MedicineItemRequest> medicines;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class PrescriptionDto {
        private Long id;
        private String prescriptionCode;
        private Long appointmentId;
        private String appointmentCode;
        private LocalDate visitDate;
        private Long patientId;
        private String patientName;
        private String patientCode;
        private Long doctorId;
        private String doctorName;
        private String doctorQualification;
        private String departmentName;
        private String diagnosis;
        private LocalDate followUpDate;
        private String additionalAdvice;
        private PrescriptionStatus status;
        private String amendmentReason;
        private LocalDateTime issuedAt;
        private List<MedicineItemRequest> medicines;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class PaymentDto {
        private Long id;
        private String transactionId;
        private Long appointmentId;
        private String appointmentCode;
        private String doctorName;
        private String departmentName;
        private LocalDate appointmentDate;
        private BigDecimal amount;
        private String paymentMethod;
        private PaymentStatus status;
        private String simulatedGatewayRef;
        private LocalDateTime paidAt;
        private String invoiceNumber;
    }

    @Data
    public static class CreateDoctorAdminRequest {
        @NotBlank
        private String fullName;
        @NotBlank @Email
        private String email;
        @NotBlank
        private String phone;
        @NotBlank @Size(min = 6)
        private String password;
        @NotNull
        private Long departmentId;
        @NotBlank
        private String qualification;
        @NotBlank
        private String specialization;
        @Min(0)
        private Integer experienceYears = 1;
        @NotNull @DecimalMin("0.0")
        private BigDecimal consultationFee;
        private String bio;
        private String profileImage;
        private Integer slotDurationMinutes = 30;
    }

    @Data
    public static class UpdateDoctorAdminRequest {
        @NotBlank
        private String fullName;
        @NotBlank
        private String phone;
        @NotNull
        private Long departmentId;
        @NotBlank
        private String qualification;
        @NotBlank
        private String specialization;
        @Min(0)
        private Integer experienceYears;
        @NotNull @DecimalMin("0.0")
        private BigDecimal consultationFee;
        private String bio;
        private String profileImage;
    }

    @Data
    public static class DepartmentRequest {
        @NotBlank
        private String name;
        @NotBlank
        private String code;
        private String description;
        private String iconName = "Stethoscope";
        private String treatmentsSummary;
        private Boolean active = true;
    }

    @Data
    public static class RescheduleAppointmentRequest {
        private Long newDoctorId;
        @NotNull
        private LocalDate newDate;
        @NotBlank
        private String newStartTime;
        @NotBlank
        private String reason;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class NotificationDto {
        private Long id;
        private String title;
        private String message;
        private NotificationType type;
        private String referenceType;
        private Long referenceId;
        private Boolean isRead;
        private LocalDateTime createdAt;
    }
}
