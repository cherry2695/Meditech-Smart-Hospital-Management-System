package com.shms.controller;

import com.shms.dto.DtoMapper;
import com.shms.dto.HospitalDtos.DepartmentDto;
import com.shms.dto.HospitalDtos.DoctorSummaryDto;
import com.shms.entity.DoctorProfile;
import com.shms.exception.ResourceNotFoundException;
import com.shms.repository.DepartmentRepository;
import com.shms.repository.DoctorProfileRepository;
import com.shms.service.SlotGenerationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final DepartmentRepository departmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final SlotGenerationService slotGenerationService;
    private final DtoMapper dtoMapper;

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentDto>> getDepartments() {
        List<DepartmentDto> list = departmentRepository.findByActiveTrueOrderByNameAsc()
                .stream().map(dtoMapper::toDepartmentDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/doctors")
    public ResponseEntity<Page<DoctorSummaryDto>> getDoctors(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal maxFee,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<DoctorProfile> doctors = doctorProfileRepository.searchActiveDoctors(
                departmentId,
                specialization != null && !specialization.isBlank() ? specialization : null,
                search != null && !search.isBlank() ? search : null,
                maxFee,
                PageRequest.of(page, size, Sort.by("id").ascending())
        );
        return ResponseEntity.ok(doctors.map(dtoMapper::toDoctorDto));
    }

    @GetMapping("/doctors/{id}")
    public ResponseEntity<DoctorSummaryDto> getDoctorById(@PathVariable Long id) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        return ResponseEntity.ok(dtoMapper.toDoctorDto(doctor));
    }

    @GetMapping("/doctors/{id}/slots")
    public ResponseEntity<List<SlotGenerationService.TimeSlotDto>> getDoctorSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        return ResponseEntity.ok(slotGenerationService.getSlotsForDoctorAndDate(doctor, date));
    }
}
