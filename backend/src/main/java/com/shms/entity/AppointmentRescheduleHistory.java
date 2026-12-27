package com.shms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "appointment_reschedule_history")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class AppointmentRescheduleHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false)
    private Appointment appointment;

    @Column(name = "previous_doctor_id", nullable = false)
    private Long previousDoctorId;

    @Column(name = "new_doctor_id", nullable = false)
    private Long newDoctorId;

    @Column(name = "previous_date", nullable = false)
    private LocalDate previousDate;

    @Column(name = "new_date", nullable = false)
    private LocalDate newDate;

    @Column(name = "previous_time", nullable = false)
    private LocalTime previousTime;

    @Column(name = "new_time", nullable = false)
    private LocalTime newTime;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "rescheduled_by_user_id", nullable = false)
    private Long rescheduledByUserId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
