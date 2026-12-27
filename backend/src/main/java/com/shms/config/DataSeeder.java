package com.shms.config;

import com.shms.entity.*;
import com.shms.enums.*;
import com.shms.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@Profile("!test")
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorWorkingHoursRepository workingHoursRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final LeavePolicyRepository leavePolicyRepository;
    private final DoctorLeaveRequestRepository leaveRequestRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:admin@meditech.hospital}")
    private String adminEmail;

    @Value("${app.admin.password:Admin@12345}")
    private String adminPassword;

    @Value("${app.admin.full-name:Dr. Eleanor Vance}")
    private String adminName;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping DataSeeder.");
            return;
        }
        log.info("Seeding Smart Hospital Management System demonstration data...");

        // 1. Leave Policy
        leavePolicyRepository.save(LeavePolicy.builder()
                .maxConsecutiveDays(10)
                .maxDaysPerMonth(7)
                .maxDaysPerYear(24)
                .minNoticeDays(2)
                .minDepartmentDoctors(1)
                .build());

        // 2. Super Admin
        User admin = userRepository.save(User.builder()
                .email(adminEmail.toLowerCase())
                .passwordHash(passwordEncoder.encode(adminPassword))
                .fullName(adminName)
                .phone("+1-555-0100")
                .role(Role.ROLE_SUPER_ADMIN)
                .active(true)
                .build());

        // 3. 10 Departments
        List<Department> departments = departmentRepository.saveAll(List.of(
                Department.builder().name("Cardiology").code("CARD").iconName("HeartPulse")
                        .description("Comprehensive heart care, interventional cardiology, ECG, echocardiography, and preventive cardiac screening.")
                        .treatmentsSummary("ECG, Echocardiogram, Angiography, Stress Testing, Hypertension Management").build(),
                Department.builder().name("Neurology").code("NEUR").iconName("Brain")
                        .description("Diagnosis and treatment of brain, spinal cord, and peripheral nervous system disorders.")
                        .treatmentsSummary("EEG, Stroke Care, Migraine Clinic, Epilepsy Management, Neuropathy Care").build(),
                Department.builder().name("Orthopedics").code("ORTH").iconName("Bone")
                        .description("Advanced musculoskeletal care, joint replacement, sports medicine, and fracture rehabilitation.")
                        .treatmentsSummary("Joint Replacement, Arthroscopy, Sports Injury Rehab, Spine Care").build(),
                Department.builder().name("Dermatology").code("DERM").iconName("Sparkles")
                        .description("Medical and cosmetic dermatology for skin, hair, and nail conditions.")
                        .treatmentsSummary("Acne Therapy, Eczema Care, Skin Cancer Screening, Laser Dermatology").build(),
                Department.builder().name("Pediatrics").code("PEDI").iconName("Baby")
                        .description("Compassionate healthcare for infants, children, and adolescents including immunizations.")
                        .treatmentsSummary("Well-Child Visits, Vaccinations, Pediatric Asthma, Growth Monitoring").build(),
                Department.builder().name("General Medicine").code("GENM").iconName("Stethoscope")
                        .description("Primary care, chronic disease management, preventive health checkups, and internal medicine.")
                        .treatmentsSummary("Annual Physicals, Diabetes Care, Thyroid Management, Preventive Screening").build(),
                Department.builder().name("Gynecology").code("GYNE").iconName("ShieldPlus")
                        .description("Women's reproductive health, prenatal care, and minimally invasive gynecological procedures.")
                        .treatmentsSummary("Prenatal Care, Ultrasound, Wellness Screening, Hormonal Therapy").build(),
                Department.builder().name("Ophthalmology").code("OPHT").iconName("Eye")
                        .description("Complete vision care, cataract surgery, glaucoma management, and retinal diagnostics.")
                        .treatmentsSummary("Vision Testing, Cataract Care, Glaucoma Screening, Retinal Exam").build(),
                Department.builder().name("ENT").code("ENT").iconName("Ear")
                        .description("Specialized care for ear, nose, throat, sinus, and hearing disorders.")
                        .treatmentsSummary("Audiometry, Sinus Endoscopy, Tonsil Care, Allergy Testing").build(),
                Department.builder().name("Dental Care").code("DENT").iconName("Smile")
                        .description("Preventive, restorative, and cosmetic dentistry with digital imaging.")
                        .treatmentsSummary("Dental Cleaning, Root Canal, Orthodontics, Digital X-Ray").build()
        ));

        // 4. 10 Doctors
        String docPass = passwordEncoder.encode("Doctor@123");
        record DocSeed(String name, String email, int deptIdx, String qual, String spec, int exp, String fee, String bio) {}
        List<DocSeed> docSeeds = List.of(
                new DocSeed("Dr. Rohan Mehta", "rohan.mehta@meditech.hospital", 0, "MD, DM (Cardiology)", "Interventional Cardiology", 14, "150.00", "Senior Cardiologist specializing in preventive heart care and non-invasive diagnostics."),
                new DocSeed("Dr. Elena Rostova", "elena.rostova@meditech.hospital", 1, "MD, PhD (Neurology)", "Clinical Neurology", 12, "165.00", "Neurologist focused on stroke prevention, migraine therapy, and neuromuscular disorders."),
                new DocSeed("Dr. Marcus Vance", "marcus.vance@meditech.hospital", 2, "MS (Orthopedics), FACS", "Joint & Sports Orthopedics", 16, "140.00", "Orthopedic surgeon specializing in minimally invasive knee and shoulder reconstruction."),
                new DocSeed("Dr. Priya Nair", "priya.nair@meditech.hospital", 3, "MD (Dermatology)", "Clinical Dermatology", 9, "110.00", "Board-certified dermatologist treating chronic skin disorders and preventive mole mapping."),
                new DocSeed("Dr. Daniel Kim", "daniel.kim@meditech.hospital", 4, "MD (Pediatrics), FAAP", "Pediatric Medicine", 11, "100.00", "Dedicated pediatrician passionate about early childhood wellness and preventive immunizations."),
                new DocSeed("Dr. Sarah Jenkins", "sarah.jenkins@meditech.hospital", 5, "MD (Internal Medicine)", "Internal & Family Medicine", 15, "95.00", "Primary care physician managing chronic metabolic conditions and comprehensive adult health."),
                new DocSeed("Dr. Amara Okafor", "amara.okafor@meditech.hospital", 6, "MD, FACOG", "Obstetrics & Gynecology", 13, "135.00", "Specialist in women's preventive healthcare, prenatal diagnostics, and holistic wellness."),
                new DocSeed("Dr. Liam O'Connor", "liam.oconnor@meditech.hospital", 7, "MD (Ophthalmology)", "Retinal & Cataract Care", 10, "125.00", "Ophthalmologist experienced in micro-incision cataract surgery and glaucoma management."),
                new DocSeed("Dr. Nadia Al-Mansoor", "nadia.almansoor@meditech.hospital", 8, "MS (ENT)", "Otolaryngology", 8, "115.00", "ENT specialist focusing on sinusitis, sleep apnea, and pediatric audiology."),
                new DocSeed("Dr. Lucas Sterling", "lucas.sterling@meditech.hospital", 9, "DDS, MDS", "Restorative Dentistry", 10, "90.00", "Dental surgeon specializing in painless endodontics and digital smile restoration.")
        );

        List<DoctorProfile> doctors = new ArrayList<>();
        for (int i = 0; i < docSeeds.size(); i++) {
            DocSeed ds = docSeeds.get(i);
            User docUser = userRepository.save(User.builder()
                    .email(ds.email())
                    .passwordHash(docPass)
                    .fullName(ds.name())
                    .phone("+1-555-02" + String.format("%02d", i + 1))
                    .role(Role.ROLE_DOCTOR)
                    .active(true)
                    .build());

            DoctorProfile doc = doctorProfileRepository.save(DoctorProfile.builder()
                    .user(docUser)
                    .department(departments.get(ds.deptIdx()))
                    .doctorCode("DOC-" + String.format("%04d", i + 101))
                    .qualification(ds.qual())
                    .specialization(ds.spec())
                    .experienceYears(ds.exp())
                    .consultationFee(new BigDecimal(ds.fee()))
                    .bio(ds.bio())
                    .slotDurationMinutes(30)
                    .maxDailyPatients(16)
                    .rating(new BigDecimal("4.85"))
                    .totalReviews(42 + i * 7)
                    .active(true)
                    .build());
            doctors.add(doc);

            for (DayOfWeek day : List.of(DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY, DayOfWeek.SATURDAY)) {
                workingHoursRepository.save(DoctorWorkingHours.builder()
                        .doctor(doc)
                        .dayOfWeek(day.name())
                        .startTime(LocalTime.of(9, 0))
                        .endTime(day == DayOfWeek.SATURDAY ? LocalTime.of(13, 0) : LocalTime.of(17, 0))
                        .breakStart(day == DayOfWeek.SATURDAY ? null : LocalTime.of(13, 0))
                        .breakEnd(day == DayOfWeek.SATURDAY ? null : LocalTime.of(14, 0))
                        .slotDurationMinutes(30)
                        .active(true)
                        .build());
            }
        }

        // 5. 20 Sample Patients
        String patPass = passwordEncoder.encode("Patient@123");
        String[] patientNames = {
                "Phoebe Buffay", "Arjun Sharma", "Neha Kapoor", "Vikram Singh", "Pooja Verma",
                "Rakesh Patel", "Ananya Joshi", "Mohit Bansal", "Olivia Chen", "Ethan Brooks",
                "Sophia Martinez", "Noah Williams", "Isabella Rossi", "Lucas Meyer", "Mia Tanaka",
                "Aiden Gallagher", "Chloe Dubois", "Benjamin Wright", "Zara Hassan", "Daniel Rivera"
        };
        String[] bloodGroups = {"O+", "A+", "B+", "AB+", "O-", "A-", "B-", "O+"};
        List<PatientProfile> patients = new ArrayList<>();
        for (int i = 0; i < patientNames.length; i++) {
            String email = i == 0 ? "patient@meditech.hospital" : "patient" + (i + 1) + "@meditech.hospital";
            User pUser = userRepository.save(User.builder()
                    .email(email)
                    .passwordHash(patPass)
                    .fullName(patientNames[i])
                    .phone("+1-555-03" + String.format("%02d", i + 1))
                    .role(Role.ROLE_PATIENT)
                    .active(true)
                    .build());

            PatientProfile pat = patientProfileRepository.save(PatientProfile.builder()
                    .user(pUser)
                    .patientCode("PAT-" + String.format("%05d", 1001 + i))
                    .dateOfBirth(LocalDate.of(1985 + (i % 15), (i % 12) + 1, (i % 25) + 1))
                    .gender(i % 2 == 0 ? "Female" : "Male")
                    .bloodGroup(bloodGroups[i % bloodGroups.length])
                    .address((100 + i * 12) + " Oakridge Avenue, Suite " + (i + 1) + ", Metro City")
                    .emergencyContact("+1-555-09" + String.format("%02d", i + 1))
                    .allergies(i % 3 == 0 ? "Penicillin" : "None reported")
                    .medicalHistorySummary(i % 4 == 0 ? "Mild seasonal allergies; routine annual checkups." : "No chronic conditions.")
                    .build());
            patients.add(pat);
        }

        // 6. Appointments (Completed, Upcoming, Cancelled) + Medical Records + Prescriptions + Payments
        LocalDate today = LocalDate.now();
        // Ensure weekday dates for realistic slots
        LocalDate upcomingDay1 = nextWeekday(today.plusDays(1));
        LocalDate upcomingDay2 = nextWeekday(today.plusDays(2));
        LocalDate pastDay1 = today.minusDays(5);
        LocalDate pastDay2 = today.minusDays(3);
        LocalDate pastDay3 = today.minusDays(1);

        // Completed appointments with records & prescriptions
        for (int i = 0; i < 6; i++) {
            PatientProfile pat = patients.get(i % 5);
            DoctorProfile doc = doctors.get(i % doctors.size());
            LocalDate d = i < 2 ? pastDay1 : (i < 4 ? pastDay2 : pastDay3);
            LocalTime t = LocalTime.of(9 + (i % 3), 0);
            Appointment apt = appointmentRepository.save(Appointment.builder()
                    .appointmentCode("APT-HIST-" + (100 + i))
                    .patient(pat)
                    .doctor(doc)
                    .department(doc.getDepartment())
                    .appointmentDate(d)
                    .startTime(t)
                    .endTime(t.plusMinutes(30))
                    .reason(i % 2 == 0 ? "Routine checkup and follow-up evaluation" : "Persistent fatigue and blood pressure check")
                    .consultationFee(doc.getConsultationFee())
                    .status(AppointmentStatus.COMPLETED)
                    .paymentStatus(PaymentStatus.SUCCESS)
                    .build());

            Payment pay = paymentRepository.save(Payment.builder()
                    .transactionId("TXN-SEED-" + (100 + i))
                    .appointment(apt)
                    .patient(pat)
                    .amount(doc.getConsultationFee())
                    .paymentMethod("SIMULATED_CARD")
                    .status(PaymentStatus.SUCCESS)
                    .simulatedGatewayRef("SIM-GW-SEED-" + (100 + i))
                    .paidAt(LocalDateTime.now().minusDays(2))
                    .build());

            invoiceRepository.save(Invoice.builder()
                    .invoiceNumber("INV-SEED-" + (100 + i))
                    .payment(pay)
                    .appointment(apt)
                    .patient(pat)
                    .amount(doc.getConsultationFee())
                    .taxAmount(BigDecimal.ZERO)
                    .totalAmount(doc.getConsultationFee())
                    .build());

            medicalRecordRepository.save(MedicalRecord.builder()
                    .appointment(apt)
                    .patient(pat)
                    .doctor(doc)
                    .diagnosis(i % 2 == 0 ? "Essential Hypertension (Controlled)" : "Seasonal Allergic Rhinitis")
                    .symptoms("Mild headache, occasional fatigue")
                    .clinicalNotes("Patient vitals stable. Recommended lifestyle adjustments and follow-up in 4 weeks.")
                    .treatmentRecommendations("Daily hydration, 30-minute walk, prescribed medication regimen.")
                    .vitalsSummary("BP: 124/80 mmHg | HR: 74 bpm | Temp: 98.4 F")
                    .build());

            Prescription rx = Prescription.builder()
                    .prescriptionCode("RX-SEED-" + (100 + i))
                    .appointment(apt)
                    .patient(pat)
                    .doctor(doc)
                    .diagnosis(i % 2 == 0 ? "Essential Hypertension (Controlled)" : "Seasonal Allergic Rhinitis")
                    .followUpDate(today.plusDays(21))
                    .additionalAdvice("Take medications after meals. Monitor blood pressure twice weekly.")
                    .status(PrescriptionStatus.ISSUED)
                    .issuedAt(LocalDateTime.now().minusDays(1))
                    .build();
            rx.getMedicines().add(PrescriptionMedicine.builder()
                    .prescription(rx)
                    .medicineName(i % 2 == 0 ? "Amlodipine" : "Cetirizine")
                    .dosage(i % 2 == 0 ? "5 mg" : "10 mg")
                    .frequency("Once daily")
                    .duration("30 days")
                    .route("Oral")
                    .instructions("Take in the morning after breakfast")
                    .build());
            rx.getMedicines().add(PrescriptionMedicine.builder()
                    .prescription(rx)
                    .medicineName("Vitamin D3")
                    .dosage("1000 IU")
                    .frequency("Once daily")
                    .duration("30 days")
                    .route("Oral")
                    .instructions("Take with lunch")
                    .build());
            prescriptionRepository.save(rx);
        }

        // Upcoming appointments
        for (int i = 0; i < 6; i++) {
            PatientProfile pat = patients.get(i % 6);
            DoctorProfile doc = doctors.get(i % 5);
            LocalDate d = i < 3 ? upcomingDay1 : upcomingDay2;
            LocalTime t = LocalTime.of(10 + (i % 3), 0);
            boolean paid = i % 2 == 0;
            Appointment apt = appointmentRepository.save(Appointment.builder()
                    .appointmentCode("APT-UP-" + (200 + i))
                    .patient(pat)
                    .doctor(doc)
                    .department(doc.getDepartment())
                    .appointmentDate(d)
                    .startTime(t)
                    .endTime(t.plusMinutes(30))
                    .reason("Scheduled specialist consultation")
                    .consultationFee(doc.getConsultationFee())
                    .status(paid ? AppointmentStatus.CONFIRMED : AppointmentStatus.BOOKED)
                    .paymentStatus(paid ? PaymentStatus.SUCCESS : PaymentStatus.PENDING)
                    .build());

            Payment pay = paymentRepository.save(Payment.builder()
                    .transactionId("TXN-UP-" + (200 + i))
                    .appointment(apt)
                    .patient(pat)
                    .amount(doc.getConsultationFee())
                    .paymentMethod("SIMULATED_CARD")
                    .status(paid ? PaymentStatus.SUCCESS : PaymentStatus.PENDING)
                    .simulatedGatewayRef("SIM-GW-UP-" + (200 + i))
                    .paidAt(paid ? LocalDateTime.now() : null)
                    .build());

            if (paid) {
                invoiceRepository.save(Invoice.builder()
                        .invoiceNumber("INV-UP-" + (200 + i))
                        .payment(pay)
                        .appointment(apt)
                        .patient(pat)
                        .amount(doc.getConsultationFee())
                        .taxAmount(BigDecimal.ZERO)
                        .totalAmount(doc.getConsultationFee())
                        .build());
            }
        }

        // Cancelled appointments
        for (int i = 0; i < 2; i++) {
            PatientProfile pat = patients.get(i);
            DoctorProfile doc = doctors.get(i + 2);
            appointmentRepository.save(Appointment.builder()
                    .appointmentCode("APT-CAN-" + (300 + i))
                    .patient(pat)
                    .doctor(doc)
                    .department(doc.getDepartment())
                    .appointmentDate(upcomingDay2)
                    .startTime(LocalTime.of(15, 0))
                    .endTime(LocalTime.of(15, 30))
                    .reason("Rescheduled personal conflict")
                    .consultationFee(doc.getConsultationFee())
                    .status(AppointmentStatus.CANCELLED)
                    .paymentStatus(PaymentStatus.REFUNDED)
                    .build());
        }

        // 7. Sample Leave Requests (Pending, Approved, Rejected)
        leaveRequestRepository.save(DoctorLeaveRequest.builder()
                .doctor(doctors.get(0))
                .leaveType(LeaveType.CONFERENCE)
                .startDate(today.plusDays(10))
                .endDate(today.plusDays(12))
                .durationDays(3)
                .reason("Attending National Cardiology Summit")
                .status(LeaveStatus.PENDING)
                .build());

        leaveRequestRepository.save(DoctorLeaveRequest.builder()
                .doctor(doctors.get(1))
                .leaveType(LeaveType.ANNUAL)
                .startDate(today.plusDays(15))
                .endDate(today.plusDays(17))
                .durationDays(3)
                .reason("Family vacation")
                .status(LeaveStatus.APPROVED)
                .adminNotes("Approved — neurology coverage confirmed")
                .reviewedBy(admin)
                .reviewedAt(LocalDateTime.now().minusDays(1))
                .build());

        leaveRequestRepository.save(DoctorLeaveRequest.builder()
                .doctor(doctors.get(2))
                .leaveType(LeaveType.PERSONAL)
                .startDate(today.plusDays(4))
                .endDate(today.plusDays(5))
                .durationDays(2)
                .reason("Personal errands")
                .status(LeaveStatus.REJECTED)
                .rejectionReason("High surgical schedule volume on requested dates")
                .reviewedBy(admin)
                .reviewedAt(LocalDateTime.now().minusDays(2))
                .build());

        // 8. Sample Notifications
        notificationRepository.save(Notification.builder()
                .user(patients.get(0).getUser())
                .title("Welcome to Meditech SHMS")
                .message("Your patient portal is ready. Browse departments, book appointments, and download digital prescriptions.")
                .type(NotificationType.APPOINTMENT_CONFIRMED)
                .isRead(false)
                .build());

        notificationRepository.save(Notification.builder()
                .user(doctors.get(0).getUser())
                .title("Upcoming Appointments Ready")
                .message("You have scheduled consultations coming up. Review patient records in your Doctor Portal.")
                .type(NotificationType.APPOINTMENT_BOOKED)
                .isRead(false)
                .build());

        notificationRepository.save(Notification.builder()
                .user(admin)
                .title("1 Pending Leave Request")
                .message("Dr. Rohan Mehta submitted a conference leave request awaiting review.")
                .type(NotificationType.LEAVE_REQUESTED)
                .isRead(false)
                .build());

        log.info("DataSeeder completed successfully.");
    }

    private LocalDate nextWeekday(LocalDate date) {
        LocalDate d = date;
        while (d.getDayOfWeek() == DayOfWeek.SUNDAY) {
            d = d.plusDays(1);
        }
        return d;
    }
}
