package com.shms.repository;

import com.shms.entity.DoctorLeaveRequest;
import com.shms.enums.LeaveStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface DoctorLeaveRequestRepository extends JpaRepository<DoctorLeaveRequest, Long> {
    List<DoctorLeaveRequest> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
    Page<DoctorLeaveRequest> findByStatusOrderByCreatedAtDesc(LeaveStatus status, Pageable pageable);
    Page<DoctorLeaveRequest> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(LeaveStatus status);
    long countByDoctorIdAndStatus(Long doctorId, LeaveStatus status);

    @Query("SELECT l FROM DoctorLeaveRequest l WHERE l.doctor.id = :doctorId " +
           "AND l.status IN :statuses " +
           "AND l.startDate <= :endDate AND l.endDate >= :startDate")
    List<DoctorLeaveRequest> findOverlappingLeaves(@Param("doctorId") Long doctorId,
                                                   @Param("statuses") List<LeaveStatus> statuses,
                                                   @Param("startDate") LocalDate startDate,
                                                   @Param("endDate") LocalDate endDate);

    @Query("SELECT CASE WHEN COUNT(l) > 0 THEN true ELSE false END FROM DoctorLeaveRequest l " +
           "WHERE l.doctor.id = :doctorId AND l.status = 'APPROVED' " +
           "AND :date BETWEEN l.startDate AND l.endDate")
    boolean isDoctorOnApprovedLeave(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);
}
