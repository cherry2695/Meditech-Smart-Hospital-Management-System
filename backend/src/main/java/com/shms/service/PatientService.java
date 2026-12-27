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
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final SlotGenerationService slotGenerationService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final DtoMapper dtoMapper;

    public PatientProfile getPatientByEmail(String email) {
        return patientProfileRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));
    }

    public Map<String, Object> getDashboard(String email) {
        PatientProfile patient = getPatientByEmail(email);
        List<Appointment> all = appointmentRepository.findByPatientIdOrderByAppointmentDateDescStartTimeDesc(patient.getId());

        LocalDate today = LocalDate.now();
        List<AppointmentDto> upcoming = all.stream()
                .filter(a -> !a.getAppointmentDate().isBefore(today)
                        && (a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.CONFIRMED || a.getStatus() == AppointmentStatus.RESCHEDULED))
                .sorted(Comparator.comparing(Appointment::getAppointmentDate).thenComparing(Appointment::getStartTime))
                .map(dtoMapper::toAppointmentDto)
                .collect(Collectors.toList());

        long completedCount = all.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long pendingCount = all.stream().filter(a -> a.getStatus() == AppointmentStatus.BOOKED || a.getStatus() == AppointmentStatus.CONFIRMED).count();

        List<PrescriptionDto> recentPrescriptions = prescriptionRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().limit(5).map(dtoMapper::toPrescriptionDto).collect(Collectors.toList());

        List<PaymentDto> recentPayments = paymentRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().limit(5).map(dtoMapper::toPaymentDto).collect(Collectors.toList());

        Map<String, Object> res = new HashMap<>();
        res.put("profile", dtoMapper.toPatientDto(patient));
        res.put("totalAppointments", all.size());
        res.put("completedVisits", completedCount);
        res.put("pendingAppointments", pendingCount);
        res.put("upcomingAppointments", upcoming);
        res.put("recentPrescriptions", recentPrescriptions);
        res.put("recentPayments", recentPayments);
        return res;
    }

    @Transactional
    public PatientSummaryDto updateProfile(String email, UpdatePatientProfileRequest req) {
        PatientProfile patient = getPatientByEmail(email);
        User user = patient.getUser();
        user.setFullName(req.getFullName().trim());
        user.setPhone(req.getPhone().trim());

        patient.setDateOfBirth(req.getDateOfBirth());
        patient.setGender(req.getGender());
        patient.setBloodGroup(req.getBloodGroup());
        patient.setAddress(req.getAddress());
        patient.setEmergencyContact(req.getEmergencyContact());
        patient.setAllergies(req.getAllergies());
        patient.setMedicalHistorySummary(req.getMedicalHistorySummary());

        patientProfileRepository.save(patient);
        return dtoMapper.toPatientDto(patient);
    }

    @Transactional
    public AppointmentDto bookAppointment(String email, BookAppointmentRequest req) {
        PatientProfile patient = getPatientByEmail(email);
        DoctorProfile doctor = doctorProfileRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        Department department = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));

        if (Boolean.FALSE.equals(doctor.getActive()) || Boolean.FALSE.equals(doctor.getUser().getActive())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selected doctor is currently unavailable");
        }
        if (req.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot book an appointment in the past");
        }

        LocalTime startTime = LocalTime.parse(req.getStartTime());
        List<SlotGenerationService.TimeSlotDto> availableSlots =
                slotGenerationService.getSlotsForDoctorAndDate(doctor, req.getAppointmentDate());

        SlotGenerationService.TimeSlotDto matchedSlot = availableSlots.stream()
                .filter(s -> LocalTime.parse(s.getStartTime()).equals(startTime) && s.isAvailable())
                .findFirst()
                .orElseThrow(() -> new ConflictException("Selected time slot is unavailable, outside working hours, or doctor is on leave"));

        // Pessimistic lock check to prevent concurrent double booking
        List<Appointment> conflicts = appointmentRepository.findActiveSlotForUpdate(
                doctor.getId(), req.getAppointmentDate(), startTime);
        if (!conflicts.isEmpty()) {
            throw new ConflictException("This time slot was just booked by another patient. Please select another slot.");
        }

        LocalTime endTime = LocalTime.parse(matchedSlot.getEndTime());
        String code = "APT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Appointment appointment = Appointment.builder()
                .appointmentCode(code)
                .patient(patient)
                .doctor(doctor)
                .department(department)
                .appointmentDate(req.getAppointmentDate())
                .startTime(startTime)
                .endTime(endTime)
                .reason(req.getReason().trim())
                .consultationFee(doctor.getConsultationFee())
                .status(req.isPayNow() ? AppointmentStatus.CONFIRMED : AppointmentStatus.BOOKED)
                .paymentStatus(req.isPayNow() ? PaymentStatus.SUCCESS : PaymentStatus.PENDING)
                .build();

        appointment = appointmentRepository.save(appointment);

        if (req.isPayNow()) {
            createPaymentAndInvoice(appointment, patient, req.getPaymentMethod(), PaymentStatus.SUCCESS);
        } else {
            createPaymentAndInvoice(appointment, patient, req.getPaymentMethod(), PaymentStatus.PENDING);
        }

        notificationService.notifyUser(
                patient.getUser(),
                "Appointment " + (req.isPayNow() ? "Confirmed" : "Booked"),
                "Your appointment with " + doctor.getUser().getFullName() + " on " + req.getAppointmentDate() + " at " + startTime + " is " + appointment.getStatus() + ".",
                req.isPayNow() ? NotificationType.APPOINTMENT_CONFIRMED : NotificationType.APPOINTMENT_BOOKED,
                "Appointment",
                appointment.getId()
        );
        notificationService.notifyUser(
                doctor.getUser(),
                "New Appointment Assigned",
                "Patient " + patient.getUser().getFullName() + " booked an appointment on " + req.getAppointmentDate() + " at " + startTime + ".",
                NotificationType.APPOINTMENT_BOOKED,
                "Appointment",
                appointment.getId()
        );
        auditLogService.log(patient.getUser(), "APPOINTMENT_BOOKED", "Appointment", appointment.getId(), "Booked " + code);

        return dtoMapper.toAppointmentDto(appointment);
    }

    private void createPaymentAndInvoice(Appointment appointment, PatientProfile patient, String method, PaymentStatus status) {
        String txnId = "TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();
        Payment payment = Payment.builder()
                .transactionId(txnId)
                .appointment(appointment)
                .patient(patient)
                .amount(appointment.getConsultationFee())
                .paymentMethod(method != null ? method : "SIMULATED_CARD")
                .status(status)
                .simulatedGatewayRef("SIM-GW-" + System.currentTimeMillis())
                .paidAt(status == PaymentStatus.SUCCESS ? LocalDateTime.now() : null)
                .build();
        payment = paymentRepository.save(payment);

        if (status == PaymentStatus.SUCCESS) {
            Invoice invoice = Invoice.builder()
                    .invoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .payment(payment)
                    .appointment(appointment)
                    .patient(patient)
                    .amount(appointment.getConsultationFee())
                    .taxAmount(BigDecimal.ZERO)
                    .totalAmount(appointment.getConsultationFee())
                    .build();
            invoiceRepository.save(invoice);

            notificationService.notifyUser(
                    patient.getUser(),
                    "Payment Completed (Simulated)",
                    "Payment of $" + appointment.getConsultationFee() + " for appointment " + appointment.getAppointmentCode() + " succeeded.",
                    NotificationType.PAYMENT_COMPLETED,
                    "Payment",
                    payment.getId()
            );
        }
    }

    @Transactional
    public AppointmentDto cancelAppointment(String email, Long appointmentId) {
        PatientProfile patient = getPatientByEmail(email);
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own appointments");
        }
        if (appointment.getStatus() == AppointmentStatus.COMPLETED || appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot cancel an appointment that is already " + appointment.getStatus());
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        if (appointment.getPaymentStatus() == PaymentStatus.SUCCESS) {
            appointment.setPaymentStatus(PaymentStatus.REFUNDED);
            paymentRepository.findByAppointmentId(appointment.getId()).ifPresent(p -> {
                p.setStatus(PaymentStatus.REFUNDED);
                paymentRepository.save(p);
            });
        }
        appointment = appointmentRepository.save(appointment);

        notificationService.notifyUser(
                patient.getUser(),
                "Appointment Cancelled",
                "Appointment " + appointment.getAppointmentCode() + " has been cancelled.",
                NotificationType.APPOINTMENT_CANCELLED,
                "Appointment",
                appointment.getId()
        );
        notificationService.notifyUser(
                appointment.getDoctor().getUser(),
                "Appointment Cancelled by Patient",
                "Patient " + patient.getUser().getFullName() + " cancelled appointment on " + appointment.getAppointmentDate() + " at " + appointment.getStartTime() + ".",
                NotificationType.APPOINTMENT_CANCELLED,
                "Appointment",
                appointment.getId()
        );
        return dtoMapper.toAppointmentDto(appointment);
    }

    @Transactional
    public PaymentDto payForAppointment(String email, Long appointmentId, String method) {
        PatientProfile patient = getPatientByEmail(email);
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Unauthorized payment access");
        }
        if (appointment.getPaymentStatus() == PaymentStatus.SUCCESS) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Appointment is already paid");
        }

        Payment payment = paymentRepository.findByAppointmentId(appointment.getId())
                .orElseGet(() -> Payment.builder()
                        .transactionId("TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase())
                        .appointment(appointment)
                        .patient(patient)
                        .amount(appointment.getConsultationFee())
                        .build());

        payment.setPaymentMethod(method != null ? method : "SIMULATED_CARD");
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setSimulatedGatewayRef("SIM-GW-" + System.currentTimeMillis());
        payment.setPaidAt(LocalDateTime.now());
        payment = paymentRepository.save(payment);

        if (invoiceRepository.findByPaymentId(payment.getId()).isEmpty()) {
            invoiceRepository.save(Invoice.builder()
                    .invoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .payment(payment)
                    .appointment(appointment)
                    .patient(patient)
                    .amount(payment.getAmount())
                    .taxAmount(BigDecimal.ZERO)
                    .totalAmount(payment.getAmount())
                    .build());
        }

        appointment.setPaymentStatus(PaymentStatus.SUCCESS);
        if (appointment.getStatus() == AppointmentStatus.BOOKED) {
            appointment.setStatus(AppointmentStatus.CONFIRMED);
        }
        appointmentRepository.save(appointment);

        notificationService.notifyUser(
                patient.getUser(),
                "Payment Completed (Simulated)",
                "Payment for appointment " + appointment.getAppointmentCode() + " completed.",
                NotificationType.PAYMENT_COMPLETED,
                "Payment",
                payment.getId()
        );
        return dtoMapper.toPaymentDto(payment);
    }

    public List<AppointmentDto> getAppointments(String email) {
        PatientProfile patient = getPatientByEmail(email);
        return appointmentRepository.findByPatientIdOrderByAppointmentDateDescStartTimeDesc(patient.getId())
                .stream().map(dtoMapper::toAppointmentDto).collect(Collectors.toList());
    }

    public AppointmentDto getAppointmentById(String email, Long id) {
        PatientProfile patient = getPatientByEmail(email);
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        if (!a.getPatient().getId().equals(patient.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Access denied");
        }
        return dtoMapper.toAppointmentDto(a);
    }

    public List<MedicalRecordDto> getMedicalHistory(String email) {
        PatientProfile patient = getPatientByEmail(email);
        return medicalRecordRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().map(dtoMapper::toMedicalRecordDto).collect(Collectors.toList());
    }

    public List<PrescriptionDto> getPrescriptions(String email) {
        PatientProfile patient = getPatientByEmail(email);
        return prescriptionRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().map(dtoMapper::toPrescriptionDto).collect(Collectors.toList());
    }

    public List<PaymentDto> getPayments(String email) {
        PatientProfile patient = getPatientByEmail(email);
        return paymentRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId())
                .stream().map(dtoMapper::toPaymentDto).collect(Collectors.toList());
    }
}
