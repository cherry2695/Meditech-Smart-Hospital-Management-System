package com.shms.repository;

import com.shms.entity.PatientProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PatientProfileRepository extends JpaRepository<PatientProfile, Long> {
    Optional<PatientProfile> findByUserId(Long userId);
    Optional<PatientProfile> findByUserEmail(String email);

    @Query("SELECT p FROM PatientProfile p WHERE " +
           "(:search IS NULL OR LOWER(p.user.fullName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(p.user.email) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "OR LOWER(p.patientCode) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<PatientProfile> searchPatients(@Param("search") String search, Pageable pageable);
}
