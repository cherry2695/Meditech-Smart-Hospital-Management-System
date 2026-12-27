package com.shms.repository;

import com.shms.entity.DoctorWorkingHours;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorWorkingHoursRepository extends JpaRepository<DoctorWorkingHours, Long> {
    List<DoctorWorkingHours> findByDoctorIdOrderByIdAsc(Long doctorId);
    Optional<DoctorWorkingHours> findByDoctorIdAndDayOfWeekIgnoreCase(Long doctorId, String dayOfWeek);
    void deleteByDoctorId(Long doctorId);
}
