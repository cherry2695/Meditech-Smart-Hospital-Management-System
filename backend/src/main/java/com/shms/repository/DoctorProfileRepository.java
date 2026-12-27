package com.shms.repository;

import com.shms.entity.DoctorProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface DoctorProfileRepository extends JpaRepository<DoctorProfile, Long> {
    Optional<DoctorProfile> findByUserId(Long userId);
    Optional<DoctorProfile> findByUserEmail(String email);
    List<DoctorProfile> findByDepartmentIdAndActiveTrue(Long departmentId);
    long countByDepartmentIdAndActiveTrue(Long departmentId);
    long countByActiveTrue();

    @Query("SELECT d FROM DoctorProfile d WHERE d.active = true " +
           "AND (:departmentId IS NULL OR d.department.id = :departmentId) " +
           "AND (:specialization IS NULL OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :specialization, '%'))) " +
           "AND (:search IS NULL OR LOWER(d.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(d.specialization) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:maxFee IS NULL OR d.consultationFee <= :maxFee)")
    Page<DoctorProfile> searchActiveDoctors(@Param("departmentId") Long departmentId,
                                            @Param("specialization") String specialization,
                                            @Param("search") String search,
                                            @Param("maxFee") BigDecimal maxFee,
                                            Pageable pageable);
}
