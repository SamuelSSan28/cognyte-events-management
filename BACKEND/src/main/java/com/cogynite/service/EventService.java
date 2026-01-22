package com.cogynite.service;

import com.cogynite.api.dto.CreateEventDto;
import com.cogynite.api.dto.EventDto;
import com.cogynite.api.dto.UpdateEventDto;
import com.cogynite.api.mapper.EventMapper;
import com.cogynite.domain.entity.Event;
import com.cogynite.domain.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EventService {
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private EventMapper eventMapper;
    
    public List<EventDto> findAll() {
        return eventRepository.findAll().stream()
            .map(eventMapper::toDto)
            .collect(Collectors.toList());
    }
    
    public EventDto findById(Long id) {
        Event event = eventRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Event not found"));
        return eventMapper.toDto(event);
    }
    
    @Transactional
    public EventDto create(CreateEventDto dto) {
        Event event = eventMapper.toEntity(dto);
        Event saved = eventRepository.save(event);
        return eventMapper.toDto(saved);
    }
    
    @Transactional
    public EventDto update(Long id, UpdateEventDto dto) {
        Event event = eventRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Event not found"));
        
        eventMapper.updateEntity(event, dto);
        Event saved = eventRepository.save(event);
        return eventMapper.toDto(saved);
    }
    
    @Transactional
    public void delete(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new RuntimeException("Event not found");
        }
        eventRepository.deleteById(id);
    }
}
