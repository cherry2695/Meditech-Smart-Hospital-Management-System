package com.shms.repository;

import com.shms.entity.AppointmentRescheduleHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRescheduleHistoryRepository extends JpaRepository<AppointmentRescheduleHistory, Long> {
    List<AppointmentRescheduleHistory> findByAppointmentIdOrderByCreatedAtDesc(Long appointmentId);
}
