package com.shms.repository;

import com.shms.entity.Appointment;
import com.shms.enums.AppointmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatientIdOrderByAppointmentDateDescStartTimeDesc(Long patientId);
    List<Appointment> findByDoctorIdOrderByAppointmentDateAscStartTimeAsc(Long doctorId);
    List<Appointment> findByDoctorIdAndAppointmentDateOrderByStartTimeAsc(Long doctorId, LocalDate date);
    long countByPatientId(Long patientId);
    long countByPatientIdAndStatus(Long patientId, AppointmentStatus status);
    long countByDoctorIdAndAppointmentDateAndStatusIn(Long doctorId, LocalDate date, List<AppointmentStatus> statuses);
    long countByAppointmentDate(LocalDate date);
    long countByStatus(AppointmentStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND a.appointmentDate = :date AND a.startTime = :startTime " +
           "AND a.status IN ('BOOKED', 'CONFIRMED', 'COMPLETED')")
    List<Appointment> findActiveSlotForUpdate(@Param("doctorId") Long doctorId,
                                              @Param("date") LocalDate date,
                                              @Param("startTime") LocalTime startTime);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND a.appointmentDate BETWEEN :startDate AND :endDate " +
           "AND a.status IN ('BOOKED', 'CONFIRMED')")
    List<Appointment> findConflictingAppointmentsForLeave(@Param("doctorId") Long doctorId,
                                                          @Param("startDate") LocalDate startDate,
                                                          @Param("endDate") LocalDate endDate);

    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND (:status IS NULL OR a.status = :status) " +
           "AND (:date IS NULL OR a.appointmentDate = :date) " +
           "AND (:search IS NULL OR LOWER(a.patient.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(a.appointmentCode) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Appointment> findDoctorAppointments(@Param("doctorId") Long doctorId,
                                             @Param("status") AppointmentStatus status,
                                             @Param("date") LocalDate date,
                                             @Param("search") String search,
                                             Pageable pageable);

    @Query("SELECT a FROM Appointment a WHERE " +
           "(:status IS NULL OR a.status = :status) " +
           "AND (:departmentId IS NULL OR a.department.id = :departmentId) " +
           "AND (:doctorId IS NULL OR a.doctor.id = :doctorId) " +
           "AND (:startDate IS NULL OR a.appointmentDate >= :startDate) " +
           "AND (:endDate IS NULL OR a.appointmentDate <= :endDate) " +
           "AND (:search IS NULL OR LOWER(a.patient.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(a.doctor.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(a.appointmentCode) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Appointment> searchAdminAppointments(@Param("status") AppointmentStatus status,
                                              @Param("departmentId") Long departmentId,
                                              @Param("doctorId") Long doctorId,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate,
                                              @Param("search") String search,
                                              Pageable pageable);

    @Query("SELECT DISTINCT a.patient.id FROM Appointment a WHERE a.doctor.id = :doctorId")
    List<Long> findDistinctPatientIdsByDoctorId(@Param("doctorId") Long doctorId);

    boolean existsByDoctorIdAndPatientId(Long doctorId, Long patientId);
}
