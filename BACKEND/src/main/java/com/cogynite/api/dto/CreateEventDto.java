package com.cogynite.api.dto;

import com.cogynite.domain.entity.EventStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateEventDto {
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    @NotNull(message = "Start date is required")
    private Instant startDate;
    
    @NotNull(message = "End date is required")
    private Instant endDate;
    
    @NotNull(message = "Price is required")
    private BigDecimal price;
    
    @NotNull(message = "Status is required")
    private EventStatus status;
    
    private String location;
    
    private List<ParticipantDto> participants = new ArrayList<>();
}
