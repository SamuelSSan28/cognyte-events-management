package com.cogynite.api.dto;

import com.cogynite.domain.entity.EventStatus;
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
public class EventDto {
    private Long id;
    private String title;
    private String description;
    private Instant startDate;
    private Instant endDate;
    private BigDecimal price;
    private EventStatus status;
    private String location;
    private List<ParticipantDto> participants = new ArrayList<>();
}
