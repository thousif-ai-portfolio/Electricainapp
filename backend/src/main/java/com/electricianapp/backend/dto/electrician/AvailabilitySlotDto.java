package com.electricianapp.backend.dto.electrician;

import com.electricianapp.backend.entity.ElectricianAvailability;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.DayOfWeek;
import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AvailabilitySlotDto {

    @NotNull
    private DayOfWeek dayOfWeek;

    @NotNull
    private LocalTime startTime;

    @NotNull
    private LocalTime endTime;

    public static AvailabilitySlotDto from(ElectricianAvailability a) {
        return new AvailabilitySlotDto(a.getDayOfWeek(), a.getStartTime(), a.getEndTime());
    }
}
