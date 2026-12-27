package com.shms.service;

import com.shms.entity.Appointment;
import com.shms.entity.DoctorProfile;
import com.shms.entity.DoctorWorkingHours;
import com.shms.enums.AppointmentStatus;
import com.shms.repository.AppointmentRepository;
import com.shms.repository.DoctorBlockedDateRepository;
import com.shms.repository.DoctorLeaveRequestRepository;
import com.shms.repository.DoctorWorkingHoursRepository;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SlotGenerationService {

    private final DoctorWorkingHoursRepository workingHoursRepository;
    private final DoctorBlockedDateRepository blockedDateRepository;
    private final DoctorLeaveRequestRepository leaveRequestRepository;
    private final AppointmentRepository appointmentRepository;

    @Data
    @Builder
    @AllArgsConstructor
    public static class TimeSlotDto {
        private String startTime;
        private String endTime;
        private boolean available;
        private String reason;
    }

    public List<TimeSlotDto> getSlotsForDoctorAndDate(DoctorProfile doctor, LocalDate date) {
        List<TimeSlotDto> slots = new ArrayList<>();
        if (date.isBefore(LocalDate.now())) {
            return slots;
        }
        if (Boolean.FALSE.equals(doctor.getActive())) {
            return slots;
        }
        if (blockedDateRepository.existsByDoctorIdAndBlockedDate(doctor.getId(), date)) {
            return slots;
        }
        if (leaveRequestRepository.isDoctorOnApprovedLeave(doctor.getId(), date)) {
            return slots;
        }

        String dayName = date.getDayOfWeek().name();
        Optional<DoctorWorkingHours> whOpt = workingHoursRepository.findByDoctorIdAndDayOfWeekIgnoreCase(doctor.getId(), dayName);
        if (whOpt.isEmpty() || Boolean.FALSE.equals(whOpt.get().getActive())) {
            return slots;
        }

        DoctorWorkingHours wh = whOpt.get();
        int duration = wh.getSlotDurationMinutes() != null && wh.getSlotDurationMinutes() > 0
                ? wh.getSlotDurationMinutes()
                : doctor.getSlotDurationMinutes();

        List<Appointment> existing = appointmentRepository.findByDoctorIdAndAppointmentDateOrderByStartTimeAsc(doctor.getId(), date);
        Set<LocalTime> bookedTimes = existing.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.BOOKED
                        || a.getStatus() == AppointmentStatus.CONFIRMED
                        || a.getStatus() == AppointmentStatus.COMPLETED)
                .map(Appointment::getStartTime)
                .collect(Collectors.toSet());

        LocalTime current = wh.getStartTime();
        LocalTime nowTime = LocalTime.now();
        boolean isToday = date.equals(LocalDate.now());

        while (!current.plusMinutes(duration).isAfter(wh.getEndTime())) {
            LocalTime slotEnd = current.plusMinutes(duration);

            boolean inBreak = wh.getBreakStart() != null && wh.getBreakEnd() != null
                    && !current.isBefore(wh.getBreakStart()) && current.isBefore(wh.getBreakEnd());

            if (!inBreak) {
                boolean isPastToday = isToday && !current.isAfter(nowTime);
                boolean isBooked = bookedTimes.contains(current);
                boolean available = !isPastToday && !isBooked;
                slots.add(TimeSlotDto.builder()
                        .startTime(current.toString())
                        .endTime(slotEnd.toString())
                        .available(available)
                        .reason(isBooked ? "Already Booked" : (isPastToday ? "Past Time" : "Available"))
                        .build());
            }
            current = slotEnd;
        }
        return slots;
    }
}
