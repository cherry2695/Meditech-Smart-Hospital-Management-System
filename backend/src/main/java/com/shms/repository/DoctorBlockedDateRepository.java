package com.shms.repository;

import com.shms.entity.DoctorBlockedDate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DoctorBlockedDateRepository extends JpaRepository<DoctorBlockedDate, Long> {
    List<DoctorBlockedDate> findByDoctorIdOrderByBlockedDateAsc(Long doctorId);
    boolean existsByDoctorIdAndBlockedDate(Long doctorId, LocalDate blockedDate);
    Optional<DoctorBlockedDate> findByDoctorIdAndBlockedDate(Long doctorId, LocalDate blockedDate);
}
