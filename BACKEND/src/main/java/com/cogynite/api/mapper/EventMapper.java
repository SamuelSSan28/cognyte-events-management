package com.cogynite.api.mapper;

import com.cogynite.api.dto.*;
import com.cogynite.domain.entity.Event;
import com.cogynite.domain.entity.Participant;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class EventMapper {
    
    public EventDto toDto(Event event) {
        EventDto dto = new EventDto();
        dto.setId(event.getId());
        dto.setTitle(event.getTitle());
        dto.setDescription(event.getDescription());
        dto.setStartDate(event.getStartDate());
        dto.setEndDate(event.getEndDate());
        dto.setPrice(event.getPrice());
        dto.setStatus(event.getStatus());
        dto.setLocation(event.getLocation());
        
        if (event.getParticipants() != null) {
            dto.setParticipants(
                event.getParticipants().stream()
                    .map(this::participantToDto)
                    .collect(Collectors.toList())
            );
        }
        
        return dto;
    }
    
    public Event toEntity(CreateEventDto dto) {
        Event event = new Event();
        event.setTitle(dto.getTitle());
        event.setDescription(dto.getDescription());
        event.setStartDate(dto.getStartDate());
        event.setEndDate(dto.getEndDate());
        event.setPrice(dto.getPrice());
        event.setStatus(dto.getStatus());
        event.setLocation(dto.getLocation());
        
        if (dto.getParticipants() != null) {
            event.setParticipants(
                dto.getParticipants().stream()
                    .map(p -> participantToEntity(p, event))
                    .collect(Collectors.toList())
            );
        }
        
        return event;
    }
    
    public void updateEntity(Event event, UpdateEventDto dto) {
        if (dto.getTitle() != null) {
            event.setTitle(dto.getTitle());
        }
        if (dto.getDescription() != null) {
            event.setDescription(dto.getDescription());
        }
        if (dto.getStartDate() != null) {
            event.setStartDate(dto.getStartDate());
        }
        if (dto.getEndDate() != null) {
            event.setEndDate(dto.getEndDate());
        }
        if (dto.getPrice() != null) {
            event.setPrice(dto.getPrice());
        }
        if (dto.getStatus() != null) {
            event.setStatus(dto.getStatus());
        }
        if (dto.getLocation() != null) {
            event.setLocation(dto.getLocation());
        }
        if (dto.getParticipants() != null) {
            event.getParticipants().clear();
            event.getParticipants().addAll(
                dto.getParticipants().stream()
                    .map(p -> participantToEntity(p, event))
                    .collect(Collectors.toList())
            );
        }
    }
    
    private ParticipantDto participantToDto(Participant participant) {
        ParticipantDto dto = new ParticipantDto();
        dto.setId(participant.getId());
        dto.setName(participant.getName());
        dto.setEmail(participant.getEmail());
        return dto;
    }
    
    private Participant participantToEntity(ParticipantDto dto, Event event) {
        Participant participant = new Participant();
        if (dto.getId() != null) {
            participant.setId(dto.getId());
        }
        participant.setName(dto.getName());
        participant.setEmail(dto.getEmail());
        participant.setEvent(event);
        return participant;
    }
}
