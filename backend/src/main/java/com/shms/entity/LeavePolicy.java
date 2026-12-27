package com.shms.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "leave_policy")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class LeavePolicy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "max_consecutive_days", nullable = false)
    @Builder.Default
    private Integer maxConsecutiveDays = 10;

    @Column(name = "max_days_per_month", nullable = false)
    @Builder.Default
    private Integer maxDaysPerMonth = 7;

    @Column(name = "max_days_per_year", nullable = false)
    @Builder.Default
    private Integer maxDaysPerYear = 24;

    @Column(name = "min_notice_days", nullable = false)
    @Builder.Default
    private Integer minNoticeDays = 2;

    @Column(name = "min_department_doctors", nullable = false)
    @Builder.Default
    private Integer minDepartmentDoctors = 1;

    @Column(name = "restricted_dates_json", columnDefinition = "TEXT")
    private String restrictedDatesJson;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
