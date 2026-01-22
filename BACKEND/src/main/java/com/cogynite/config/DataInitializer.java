package com.cogynite.config;

import com.cogynite.domain.entity.Event;
import com.cogynite.domain.entity.EventStatus;
import com.cogynite.domain.entity.Participant;
import com.cogynite.domain.entity.User;
import com.cogynite.domain.repository.EventRepository;
import com.cogynite.domain.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            initializeUsers();
        }
        
        if (eventRepository.count() == 0) {
            initializeEvents();
        }
    }
    
    private void initializeUsers() {
        User admin = new User();
        admin.setEmail("admin@example.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setName("Administrador");
        userRepository.save(admin);
        
        User user = new User();
        user.setEmail("joao@email.com");
        user.setPassword(passwordEncoder.encode("user123"));
        user.setName("João Silva");
        userRepository.save(user);
    }
    
    private void initializeEvents() {
        // Event 1: Curso de UI/UX
        Event event1 = createEvent(
            "Curso de UI/UX", "Design de interfaces modernas",
            "2026-01-10T09:00:00.000Z", "2026-01-10T17:00:00.000Z",
            new BigDecimal("199.00"), EventStatus.COMPLETED, "Porto Alegre, RS"
        );
        eventRepository.saveAndFlush(event1);
        addParticipants(event1, List.of(
            new String[]{"Maria Silva", "maria.silva@email.com"},
            new String[]{"João Santos", "joao.santos@email.com"},
            new String[]{"Ana Costa", "ana.costa@email.com"}
        ));
        
        // Event 2: Workshop de React
        Event event2 = createEvent(
            "Workshop de React", "Aprenda React do zero ao avançado",
            "2026-02-15T09:00:00.000Z", "2026-02-15T17:00:00.000Z",
            new BigDecimal("299.00"), EventStatus.STARTED, "São Paulo, SP"
        );
        eventRepository.saveAndFlush(event2);
        addParticipants(event2, List.of(
            new String[]{"Pedro Oliveira", "pedro.oliveira@email.com"},
            new String[]{"Carla Mendes", "carla.mendes@email.com"},
            new String[]{"Lucas Ferreira", "lucas.ferreira@email.com"},
            new String[]{"Julia Rodrigues", "julia.rodrigues@email.com"}
        ));
        
        // Event 3: Meetup de JavaScript
        Event event3 = createEvent(
            "Meetup de JavaScript", "Networking e palestras sobre JS",
            "2026-02-28T19:00:00.000Z", "2026-02-28T21:00:00.000Z",
            BigDecimal.ZERO, EventStatus.PAUSED, "Belo Horizonte, MG"
        );
        eventRepository.saveAndFlush(event3);
        addParticipants(event3, List.of(
            new String[]{"Roberto Alves", "roberto.alves@email.com"},
            new String[]{"Fernanda Lima", "fernanda.lima@email.com"}
        ));
        
        // Event 4: Conferência de DevOps
        Event event4 = createEvent(
            "Conferência de DevOps", "As melhores práticas de DevOps",
            "2026-03-20T08:00:00.000Z", "2026-03-20T18:00:00.000Z",
            new BigDecimal("450.00"), EventStatus.STARTED, "Rio de Janeiro, RJ"
        );
        eventRepository.saveAndFlush(event4);
        addParticipants(event4, List.of(
            new String[]{"Marcos Souza", "marcos.souza@email.com"},
            new String[]{"Patricia Rocha", "patricia.rocha@email.com"},
            new String[]{"Ricardo Martins", "ricardo.martins@email.com"},
            new String[]{"Beatriz Nunes", "beatriz.nunes@email.com"},
            new String[]{"Gabriel Pereira", "gabriel.pereira@email.com"}
        ));
        
        // Event 5: Hackathon Startup
        Event event5 = createEvent(
            "Hackathon Startup", "48 horas de inovação",
            "2026-04-10T08:00:00.000Z", "2026-04-12T20:00:00.000Z",
            new BigDecimal("150.00"), EventStatus.STARTED, "Curitiba, PR"
        );
        eventRepository.saveAndFlush(event5);
        addParticipants(event5, List.of(
            new String[]{"Thiago Barbosa", "thiago.barbosa@email.com"},
            new String[]{"Larissa Campos", "larissa.campos@email.com"},
            new String[]{"Bruno Araújo", "bruno.araujo@email.com"}
        ));
        
        // Event 6: Palestra sobre IA
        Event event6 = createEvent(
            "Palestra sobre IA", "O futuro da inteligência artificial",
            "2026-05-05T14:00:00.000Z", "2026-05-05T17:00:00.000Z",
            new BigDecimal("50.00"), EventStatus.PAUSED, "Brasília, DF"
        );
        eventRepository.saveAndFlush(event6);
        addParticipants(event6, List.of(
            new String[]{"Camila Dias", "camila.dias@email.com"},
            new String[]{"Diego Ramos", "diego.ramos@email.com"},
            new String[]{"Isabela Teixeira", "isabela.teixeira@email.com"},
            new String[]{"Gustavo Lopes", "gustavo.lopes@email.com"}
        ));
    }
    
    private Event createEvent(String title, String description, 
                              String startDate, String endDate, 
                              BigDecimal price, EventStatus status, String location) {
        Event event = new Event();
        event.setTitle(title);
        event.setDescription(description);
        event.setStartDate(Instant.parse(startDate));
        event.setEndDate(Instant.parse(endDate));
        event.setPrice(price);
        event.setStatus(status);
        event.setLocation(location);
        event.setParticipants(new ArrayList<>());
        return event;
    }
    
    private void addParticipants(Event event, List<String[]> participants) {
        for (String[] participant : participants) {
            Participant p = new Participant();
            p.setName(participant[0]);
            p.setEmail(participant[1]);
            p.setEvent(event);
            event.getParticipants().add(p);
        }
    }
}
