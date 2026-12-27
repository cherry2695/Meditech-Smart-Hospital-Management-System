package com.shms;

import com.shms.dto.AuthDtos.RegisterPatientRequest;
import com.shms.dto.HospitalDtos.*;
import com.shms.entity.*;
import com.shms.enums.LeaveStatus;
import com.shms.enums.LeaveType;
import com.shms.enums.PrescriptionStatus;
import com.shms.enums.Role;
import com.shms.exception.ApiException;
import com.shms.exception.ConflictException;
import com.shms.repository.*;
import com.shms.service.AdminService;
import com.shms.service.AuthService;
import com.shms.service.DoctorService;
import com.shms.service.PatientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class HospitalWorkflowIntegrationTest {

    @Autowired private AuthService authService;
    @Autowired private PatientService patientService;
    @Autowired private DoctorService doctorService;
    @Autowired private AdminService adminService;
    @Autowired private UserRepository userRepository;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private LeavePolicyRepository leavePolicyRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private String adminEmail = "admin.test@meditech.hospital";
    private String doctorEmail = "doc.test@meditech.hospital";
    private String patientEmail = "pat.test@meditech.hospital";
    private Long departmentId;
    private Long doctorId;

    @BeforeEach
    void setup() {
        leavePolicyRepository.save(LeavePolicy.builder()
                .maxConsecutiveDays(5)
                .maxDaysPerMonth(7)
                .maxDaysPerYear(20)
                .minNoticeDays(2)
                .minDepartmentDoctors(1)
                .build());

        userRepository.save(User.builder()
                .email(adminEmail)
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .fullName("Admin Test")
                .role(Role.ROLE_SUPER_ADMIN)
                .active(true)
                .build());

        DepartmentDto dept = adminService.createDepartment(new DepartmentRequest() {{
            setName("Cardiology Test");
            setCode("CARDT");
            setDescription("Heart Care");
        }});
        departmentId = dept.getId();

        CreateDoctorAdminRequest docReq = new CreateDoctorAdminRequest();
        docReq.setFullName("Dr. Test Heart");
        docReq.setEmail(doctorEmail);
        docReq.setPhone("1234567890");
        docReq.setPassword("Doctor@123");
        docReq.setDepartmentId(departmentId);
        docReq.setQualification("MD");
        docReq.setSpecialization("Cardiology");
        docReq.setConsultationFee(new BigDecimal("100.00"));
        DoctorSummaryDto doc = adminService.createDoctor(adminEmail, docReq);
        doctorId = doc.getId();

        RegisterPatientRequest patReq = new RegisterPatientRequest();
        patReq.setFullName("Patient Test");
        patReq.setEmail(patientEmail);
        patReq.setPhone("9876543210");
        patReq.setPassword("Patient@123");
        authService.registerPatient(patReq);
    }

    private LocalDate nextWeekday(LocalDate d) {
        while (d.getDayOfWeek() == DayOfWeek.SATURDAY || d.getDayOfWeek() == DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }

    @Test
    void bookingDoubleBookingPreventionAndPrescriptionFlow() {
        LocalDate targetDate = nextWeekday(LocalDate.now().plusDays(3));

        BookAppointmentRequest bookReq = new BookAppointmentRequest();
        bookReq.setDoctorId(doctorId);
        bookReq.setDepartmentId(departmentId);
        bookReq.setAppointmentDate(targetDate);
        bookReq.setStartTime("10:00");
        bookReq.setReason("Chest checkup");
        bookReq.setPayNow(true);

        AppointmentDto apt = patientService.bookAppointment(patientEmail, bookReq);
        assertNotNull(apt.getId());

        // Double-booking same slot must fail
        assertThrows(ConflictException.class, () -> patientService.bookAppointment(patientEmail, bookReq));

        // Past date booking must fail
        BookAppointmentRequest pastReq = new BookAppointmentRequest();
        pastReq.setDoctorId(doctorId);
        pastReq.setDepartmentId(departmentId);
        pastReq.setAppointmentDate(LocalDate.now().minusDays(1));
        pastReq.setStartTime("10:00");
        pastReq.setReason("Past test");
        assertThrows(ApiException.class, () -> patientService.bookAppointment(patientEmail, pastReq));

        // Doctor completes consultation & issues multi-medicine prescription
        ConsultationRequest consultReq = new ConsultationRequest();
        consultReq.setAppointmentId(apt.getId());
        consultReq.setDiagnosis("Normal Sinus Rhythm");
        consultReq.setClinicalNotes("All vitals normal");
        consultReq.setMarkCompleted(true);
        MedicalRecordDto mr = doctorService.saveConsultation(doctorEmail, consultReq);
        assertEquals("Normal Sinus Rhythm", mr.getDiagnosis());

        MedicineItemRequest m1 = new MedicineItemRequest();
        m1.setMedicineName("Aspirin");
        m1.setDosage("75mg");
        m1.setFrequency("Once daily");
        m1.setDuration("14 days");

        MedicineItemRequest m2 = new MedicineItemRequest();
        m2.setMedicineName("Vitamin B12");
        m2.setDosage("500mcg");
        m2.setFrequency("Once daily");
        m2.setDuration("30 days");

        CreatePrescriptionRequest rxReq = new CreatePrescriptionRequest();
        rxReq.setAppointmentId(apt.getId());
        rxReq.setDiagnosis("Normal Sinus Rhythm");
        rxReq.setStatus(PrescriptionStatus.ISSUED);
        rxReq.setMedicines(List.of(m1, m2));

        PrescriptionDto rx = doctorService.createPrescription(doctorEmail, rxReq);
        assertEquals(2, rx.getMedicines().size());
        assertEquals(1, patientService.getPrescriptions(patientEmail).size());
    }

    @Test
    void leavePolicyValidationAndConflictDetection() {
        LocalDate start = nextWeekday(LocalDate.now().plusDays(5));

        // Exceeding maxConsecutiveDays (5) must fail
        LeaveRequestCreate tooLong = new LeaveRequestCreate();
        tooLong.setLeaveType(LeaveType.ANNUAL);
        tooLong.setStartDate(start);
        tooLong.setEndDate(start.plusDays(8));
        tooLong.setReason("Too long");
        assertThrows(ApiException.class, () -> doctorService.submitLeaveRequest(doctorEmail, tooLong));

        // Book an appointment on 'start' date first
        BookAppointmentRequest bookReq = new BookAppointmentRequest();
        bookReq.setDoctorId(doctorId);
        bookReq.setDepartmentId(departmentId);
        bookReq.setAppointmentDate(start);
        bookReq.setStartTime("11:00");
        bookReq.setReason("Checkup");
        bookReq.setPayNow(true);
        patientService.bookAppointment(patientEmail, bookReq);

        // Doctor applies for valid 2-day leave covering 'start'
        LeaveRequestCreate validLeave = new LeaveRequestCreate();
        validLeave.setLeaveType(LeaveType.ANNUAL);
        validLeave.setStartDate(start);
        validLeave.setEndDate(start.plusDays(1));
        validLeave.setReason("Family event");
        LeaveRequestDto leaveDto = doctorService.submitLeaveRequest(doctorEmail, validLeave);
        assertEquals(LeaveStatus.PENDING, leaveDto.getStatus());

        // Admin approves leave -> detects 1 conflicting appointment
        Map<String, Object> approval = adminService.approveLeave(adminEmail, leaveDto.getId(), new LeaveReviewRequest());
        List<?> conflicts = (List<?>) approval.get("conflictingAppointments");
        assertEquals(1, conflicts.size());

        // Analytics check
        Map<String, Object> analytics = adminService.getDashboardAndAnalytics(null, null, null, null);
        assertTrue((Long) analytics.get("approvedLeaves") >= 1);
    }
}
