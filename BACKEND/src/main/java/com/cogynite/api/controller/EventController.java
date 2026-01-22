package com.cogynite.api.controller;

import com.cogynite.api.dto.CreateEventDto;
import com.cogynite.api.dto.EventDto;
import com.cogynite.api.dto.UpdateEventDto;
import com.cogynite.service.EventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/events")
@CrossOrigin(origins = "*")
@Tag(name = "Events", description = "Endpoints para gerenciamento de eventos")
public class EventController {
    
    @Autowired
    private EventService eventService;
    
    @Operation(summary = "Listar eventos", description = "Retorna todos os eventos (público)")
    @GetMapping
    public ResponseEntity<List<EventDto>> findAll() {
        List<EventDto> events = eventService.findAll();
        return ResponseEntity.ok(events);
    }
    
    @Operation(summary = "Buscar evento por ID", description = "Retorna um evento específico pelo ID (público)")
    @GetMapping("/{id}")
    public ResponseEntity<EventDto> findById(@PathVariable Long id) {
        try {
            EventDto event = eventService.findById(id);
            return ResponseEntity.ok(event);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Criar evento", description = "Cria um novo evento (requer autenticação)", 
               security = @SecurityRequirement(name = "bearer-jwt"))
    @PostMapping
    public ResponseEntity<EventDto> create(@Valid @RequestBody CreateEventDto dto) {
        try {
            EventDto event = eventService.create(dto);
            return ResponseEntity.status(HttpStatus.CREATED).body(event);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @Operation(summary = "Atualizar evento", description = "Atualiza um evento existente (requer autenticação)", 
               security = @SecurityRequirement(name = "bearer-jwt"))
    @PatchMapping("/{id}")
    public ResponseEntity<EventDto> update(@PathVariable Long id, @Valid @RequestBody UpdateEventDto dto) {
        try {
            EventDto event = eventService.update(id, dto);
            return ResponseEntity.ok(event);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @Operation(summary = "Deletar evento", description = "Remove um evento (requer autenticação)", 
               security = @SecurityRequirement(name = "bearer-jwt"))
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            eventService.delete(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
