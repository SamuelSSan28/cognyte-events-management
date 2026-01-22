# Event Management API - Backend Documentation

## Overview

This is a RESTful API for managing events, built with Spring Boot, Java 21, and following layered architecture principles.

## Tech Stack

- **Framework**: Spring Boot 3.2.0
- **Language**: Java 21
- **Database**: SQLite (with Hibernate ORM)
- **Security**: Spring Security + JWT (JSON Web Tokens)
- **Build Tool**: Maven
- **API Documentation**: Swagger/OpenAPI (SpringDoc)
- **Validation**: Jakarta Bean Validation

## Architecture Decisions

### Layered Architecture

The application follows a layered architecture with clear separation of concerns:

```
src/main/java/com/cogynite/
├── domain/          # Business entities and repositories (data layer)
├── api/             # Controllers, DTOs, Mappers (presentation layer)
├── service/         # Business logic layer
├── security/        # Security configuration and JWT handling
└── config/          # Application configuration
```

**Why Layered Architecture?**

1. **Separation of Concerns**: Each layer has a single responsibility
2. **Testability**: Business logic can be tested independently of infrastructure
3. **Maintainability**: Changes in one layer don't cascade to others
4. **Scalability**: Easy to add new features without breaking existing code
5. **Team Collaboration**: Different teams can work on different layers

### Folder Structure & Separation of Concerns

#### `domain/` - Data Layer
- **Entities**: JPA entities representing database tables (`Event`, `Participant`, `User`, `EventStatus`)
- **Repositories**: Spring Data JPA repositories for data access (`EventRepository`, `UserRepository`)
- **Custom Generators**: SQLite-compatible ID generators

**Key Decision**: Entities are pure data models. Business logic lives in services, not entities.

#### `api/` - Presentation Layer
- **Controllers**: REST endpoints (`EventController`, `AuthController`)
- **DTOs**: Data Transfer Objects for API requests/responses
- **Mappers**: Convert between entities and DTOs
- **Exception Handlers**: Global exception handling for consistent error responses

**Key Decision**: Controllers are thin - they only handle HTTP concerns. Business logic is delegated to services.

#### `service/` - Business Logic Layer
- **Services**: Business logic and orchestration (`EventService`, `AuthService`)
- Each service encapsulates business rules and coordinates between repositories

**Key Decision**: Services are stateless and transactional. They enforce business rules and coordinate data access.

#### `security/` - Security Layer
- **JWT Token Provider**: Generates and validates JWT tokens
- **Authentication Filter**: Intercepts requests and validates JWT tokens
- **Security Configuration**: Spring Security configuration with CORS and endpoint protection

**Key Decision**: Security is centralized and declarative. Public endpoints are explicitly configured.

#### `config/` - Configuration Layer
- **Data Initializer**: Populates database with sample data on startup
- **OpenAPI Config**: Swagger/OpenAPI documentation configuration

## Database Strategy

### Why SQLite?

**Decision**: SQLite was chosen for this application.

**Reasoning**:

- **Simplicity**: No separate database server required
- **Development**: Fast setup, easy to reset and test
- **File-Based**: Database is a single file, easy to backup and version control
- **Sufficient**: Meets requirements for this application's scale
- **Portability**: Database file can be easily moved between environments

**Limitations & Considerations**:
- **Concurrency**: SQLite handles concurrent reads well, but writes are serialized
- **Scalability**: Not suitable for high-write scenarios or distributed systems
- **Production**: For production, PostgreSQL or MySQL would be recommended

**Custom ID Generator**: SQLite doesn't support `getGeneratedKeys()`, so a custom `SQLiteSequenceGenerator` was implemented using `ThreadLocal` and `AtomicLong` for thread-safe ID generation.

### Database Schema

- **Events**: Main entity with title, description, dates, price, status, location
- **Participants**: Many-to-one relationship with events
- **Users**: Authentication and authorization

**Key Decision**: Participants are stored as separate entities (not JSON) for proper normalization and querying capabilities.

## Security Strategy

### JWT-Based Authentication

**Decision**: JWT tokens for stateless authentication.

**Reasoning**:
- **Stateless**: No server-side session storage required
- **Scalable**: Works well in distributed systems
- **Standard**: Industry-standard authentication mechanism
- **Mobile-Friendly**: Works well with mobile applications

**Implementation**:
- Tokens contain user ID and email
- Tokens expire after 24 hours (configurable)
- Secret key must be at least 256 bits (configured in `application.properties`)

### Endpoint Security

**Public Endpoints**:
- `POST /auth/login` - User authentication
- `GET /events` - List all events
- `GET /events/{id}` - Get event details

**Protected Endpoints** (require JWT token):
- `POST /events` - Create event
- `PATCH /events/{id}` - Update event
- `DELETE /events/{id}` - Delete event

**Key Decision**: GET operations are public to allow unauthenticated users to browse events. Write operations require authentication.

### CORS Configuration

CORS is configured to allow requests from frontend origins:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000` (Alternative frontend port)
- `http://localhost:3001` (JSON Server)

**Production Note**: Update `cors.allowed-origins` in `application.properties` for production domains.

## Error Handling Strategy

### Multi-Layer Error Handling

1. **Controller Layer**:
   - Catches service exceptions
   - Returns appropriate HTTP status codes
   - Converts exceptions to user-friendly error responses

2. **Service Layer**:
   - Validates business rules
   - Throws domain-specific exceptions
   - Handles data access errors

3. **Global Exception Handler** (`GlobalExceptionHandler`):
   - Centralized exception handling
   - Consistent error response format
   - Validation error formatting
   - Generic error messages for security

**Error Response Format**:
```json
{
  "message": "Error description"
}
```

**Validation Errors**:
```json
{
  "fieldName": "Validation error message"
}
```

**Key Decision**: Never expose internal error details (stack traces, database errors) to clients. Generic messages protect system internals.

## Data Validation Strategy

### Validation Layers

1. **DTO Validation** (Jakarta Bean Validation):
   - `@NotNull`, `@NotBlank`, `@Valid` annotations
   - Validates request data before it reaches services
   - Returns 400 Bad Request for invalid data

2. **Service Layer Validation**:
   - Business rule validation
   - Cross-field validation (e.g., endDate > startDate)
   - Data consistency checks

3. **Entity Constraints**:
   - Database-level constraints (NOT NULL, UNIQUE)
   - JPA annotations enforce data integrity

**Key Decision**: Validate at multiple layers - DTOs for input validation, services for business rules, database for data integrity.

## API Documentation

### Swagger/OpenAPI Integration

**Decision**: Swagger UI for interactive API documentation.

**Benefits**:
- Interactive API testing in browser
- Auto-generated documentation from code
- JWT authentication support in Swagger UI
- OpenAPI specification export

**Access**:
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/api-docs

**Key Decision**: All endpoints are documented with `@Operation` annotations. Security requirements are marked with `@SecurityRequirement`.

## Scalability Considerations

### How the Application Would Scale

#### Adding New Features

1. **New Entity (e.g., "Venues")**:
   - Add `domain/entity/Venue.java`
   - Add `domain/repository/VenueRepository.java`
   - Add `api/dto/VenueDto.java`
   - Add `api/mapper/VenueMapper.java`
   - Add `service/VenueService.java`
   - Add `api/controller/VenueController.java`
   - No changes to existing code

2. **New Feature (e.g., "Event Categories")**:
   - Extend `Event` entity with category field
   - Add category filtering to `EventService`
   - Add category endpoints to `EventController`
   - Existing code remains unchanged

#### Database Migration

For production, consider:
- **PostgreSQL/MySQL**: Replace SQLite for better concurrency and scalability
- **Flyway/Liquibase**: Database migration management
- **Connection Pooling**: Already configured with HikariCP

#### Performance Optimization

1. **Caching**: Add Spring Cache for frequently accessed data
2. **Pagination**: Implement pagination for list endpoints
3. **Lazy Loading**: Use `FetchType.LAZY` for relationships (already implemented)
4. **Query Optimization**: Use `@Query` annotations for custom queries
5. **Database Indexing**: Add indexes for frequently queried fields

#### Horizontal Scaling

- **Stateless Design**: JWT tokens enable stateless authentication
- **Load Balancing**: Application can be deployed behind a load balancer
- **Database**: Move to PostgreSQL/MySQL for distributed database support

## Security & Robustness

### Security Measures

1. **Password Hashing**:
   - BCrypt password encoding
   - Passwords never stored in plain text
   - Configurable strength

2. **JWT Security**:
   - Secret key must be at least 256 bits
   - Token expiration enforced
   - Token validation on every request

3. **Input Validation**:
   - All inputs validated with Jakarta Bean Validation
   - SQL injection prevented by JPA/Hibernate
   - XSS protection through proper serialization

4. **Error Message Security**:
   - Generic error messages for users
   - Detailed errors only in development
   - No stack traces exposed to clients

### Robustness Measures

1. **Transaction Management**:
   - `@Transactional` annotations ensure data consistency
   - Rollback on exceptions
   - Proper isolation levels

2. **Exception Handling**:
   - Global exception handler catches all exceptions
   - Graceful degradation
   - Consistent error responses

3. **Data Integrity**:
   - Database constraints enforce data rules
   - Foreign key relationships maintained
   - Cascade operations properly configured

4. **Connection Management**:
   - HikariCP connection pooling
   - Automatic connection recovery
   - Configurable pool size

## Technical Decisions

### Why Swagger/OpenAPI?

- **Documentation**: Auto-generated, always up-to-date
- **Testing**: Interactive API testing
- **Contract**: API contract definition
- **Integration**: Easy integration with API clients

## Project Setup

### Prerequisites

- **Java Development Kit (JDK) 21** or higher
- **Maven 3.6+**
- **Git** (optional)

### Installation on Linux Mint

See [INSTALL_JDK21.md](./INSTALL_JDK21.md) for detailed Java 21 installation instructions.

Quick setup:
```bash
# Install JDK 21
sudo apt update
sudo apt install openjdk-21-jdk

# Verify installation
java -version
javac -version
mvn -version
```

### Running the Application

```bash
# Navigate to backend directory
cd BACKEND

# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The API will be available at:
- **API**: http://localhost:8080
- **Swagger UI**: http://localhost:8080/swagger-ui.html

### Default Users

The application initializes with:
- **Admin**: `admin@example.com` / `admin123`
- **User**: `joao@email.com` / `user123`

### Database

- **Type**: SQLite
- **File**: `events.db` (created automatically in BACKEND directory)
- **Initialization**: Pre-populated with sample events on first run

## API Endpoints

### Authentication

- `POST /auth/login` - User login (public)
  ```json
  {
    "email": "admin@example.com",
    "password": "admin123"
  }
  ```

### Events

- `GET /events` - List all events (public)
- `GET /events/{id}` - Get event by ID (public)
- `POST /events` - Create event (authenticated)
- `PATCH /events/{id}` - Update event (authenticated)
- `DELETE /events/{id}` - Delete event (authenticated)

**Note**: Use Swagger UI for complete API documentation and testing.

## Configuration

### Application Properties

Key configuration in `src/main/resources/application.properties`:

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:sqlite:events.db
spring.jpa.hibernate.ddl-auto=update

# JWT
jwt.secret=your-secret-key-change-in-production-min-256-bits
jwt.expiration=86400000

# CORS
cors.allowed-origins=http://localhost:5173,http://localhost:3000,http://localhost:3001
```

### Environment-Specific Configuration

- `application.properties` - Default configuration (safe to commit)
- `application-dev.properties` - Development configuration (safe to commit)
- `application-prod.properties.example` - Production template (safe to commit)
- `application-prod.properties` - Production configuration (NOT committed - use environment variables or external config)

**Important**: 
- Never commit `application-prod.properties` with real secrets
- Use environment variables for production secrets
- Copy `application-prod.properties.example` and fill with real values locally


## Future Improvements

1. **Testing**: Add unit tests (JUnit 5) and integration tests (Spring Boot Test)
2. **Database Migration**: Add Flyway or Liquibase for database versioning
3. **Production Database**: Migrate to PostgreSQL or MySQL
4. **Caching**: Add Spring Cache for performance optimization
5. **Pagination**: Implement pagination for list endpoints
6. **Logging**: Add structured logging (Logback, Log4j2)
7. **Monitoring**: Add Spring Boot Actuator for health checks and metrics
8. **API Versioning**: Implement API versioning strategy
9. **Rate Limiting**: Add rate limiting for API protection
10. **Documentation**: Enhance API documentation with examples

## Troubleshooting

### Common Issues

**Port 8080 already in use**:
```bash
# Find process using port
sudo lsof -i :8080
# Kill process or change port in application.properties
```

**JWT token issues**:
- Verify `jwt.secret` is at least 256 bits
- Check token expiration settings

**CORS errors**:
- Verify `cors.allowed-origins` includes your frontend URL
- Check browser console for specific CORS errors

## Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [Maven Guide](https://maven.apache.org/guides/)
- [Java 21 Documentation](https://docs.oracle.com/en/java/javase/21/)
- [Swagger/OpenAPI](https://swagger.io/specification/)
