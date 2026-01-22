# Event Management SPA - Frontend Documentation

## Overview

This is a production-ready Single Page Application (SPA) for managing events, built with React, TypeScript, and following Clean Architecture principles. The application demonstrates enterprise-level architecture, scalability considerations, and best practices in modern frontend development.

## Tech Stack

- **Framework**: React 18.2 with Hooks
- **Language**: TypeScript (strict mode)
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: React Context API
- **Form Management**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS + shadcn/ui components
- **Date Handling**: date-fns
- **Mock API**: JSON Server

## Architecture Decisions

### Why React + Vite Instead of Next.js?

**Decision**: React + Vite was chosen over Next.js for this application.

**Reasoning**:

- **SPA Application**: This is a dashboard-style SPA, not a content-heavy website
- **No SSR Needed**: All content is dynamic and user-specific, no SEO requirements
- **Simplicity**: Faster development, simpler configuration, smaller bundle size
- **Better Fit**: Clean Architecture works better with pure React SPA
- **External API**: Using separate REST API, no need for Next.js API routes

**When Next.js Would Be Better**: Public websites requiring SEO, SSR, or content-heavy applications.

### Clean Architecture / Domain-Driven Design (DDD)

The application follows Clean Architecture principles with clear separation of concerns across four main layers:

```
src/
├── domain/          # Business logic and entities (innermost layer)
├── application/     # Use cases and business rules
├── infrastructure/  # External concerns (API, storage)
└── presentation/    # UI components and pages (outermost layer)
```

**Why Clean Architecture?**

1. **Testability**: Business logic is isolated from UI and infrastructure, making unit testing straightforward
2. **Maintainability**: Changes in one layer don't cascade to others
3. **Scalability**: Easy to add new features without breaking existing code
4. **Independence**: Can swap UI frameworks or API implementations without affecting business logic

### Folder Structure & Separation of Concerns

#### `domain/` - Business Logic Layer
- **Entities**: Core business objects (`Event`, `User`) with domain rules
- **Value Objects**: Immutable objects representing domain concepts (`DateRange`, `Price`)
- **Repositories**: Interfaces defining data access contracts (`IEventRepository`, `IAuthRepository`)


#### `application/` - Use Cases Layer
- **Use Cases**: Single-responsibility operations (e.g., `CreateEventUseCase`, `ListEventsUseCase`)
- Each use case orchestrates domain entities and repositories

**Key Decision**: Use cases follow the Command/Query pattern, making the application's capabilities explicit and testable.

#### `infrastructure/` - External Concerns
- **API Layer**: HTTP client configuration and repository implementations
- **Storage**: LocalStorage abstraction for token management
- **Client**: Centralized Axios instance with interceptors for error handling

#### `presentation/` - UI Layer
- **Components**: Reusable UI components following composition pattern
- **Pages**: Route-level components
- **Contexts**: Global state management (Auth, Events)
- **Hooks**: Custom hooks for component logic
- **Utils**: Presentation-specific utilities (formatting, validation schemas)

**Key Decision**: Components are pure presentation. Business logic lives in use cases, not components.

#### `shared/` - Cross-Cutting Concerns
- **Types**: Shared TypeScript interfaces
- **Constants**: Application constants (event statuses)
- **Utils**: Pure utility functions (formatting, filtering, validation)

## State Management Strategy

### Explicit State Management: React Context API

**Decision**: Use React Context API instead of external libraries (Redux, Zustand) because:

1. **Simplicity**: No external dependencies for state management
2. **Sufficient**: Application state is not complex enough to warrant Redux
3. **Performance**: Context API is performant for our use case with proper memoization
4. **Bundle Size**: Smaller bundle without additional state management libraries

### State Flow

```
User Action (Component)
    ↓
Custom Hook (useEvents, useAuth)
    ↓
Context Provider (EventContext, AuthContext)
    ↓
Use Case (CreateEventUseCase, etc.)
    ↓
Repository (EventRepository, AuthRepository)
    ↓
API Client (Axios)
    ↓
Backend API
```

**State Layers:**

1. **Local State** (`useState`): Component-specific UI state (modals, form inputs)
2. **Context State**: Global application state (auth, events list)
3. **Server State**: Fetched data cached in context

**Optimistic Updates**: The application updates the UI immediately on user actions (create, update, delete) and reverts if the API call fails, providing better UX.

## Error Handling Strategy

### Multi-Layer Error Handling

1. **API Layer** (`infrastructure/api/client.ts`):
   - Axios interceptors catch network errors
   - Transforms HTTP errors into user-friendly messages
   - Handles 401 (unauthorized) by redirecting to login

2. **Repository Layer**:
   - Validates API responses
   - Throws typed errors for use cases to handle

3. **Use Case Layer**:
   - Catches repository errors
   - Applies business rule validations
   - Throws domain-specific errors

4. **Presentation Layer**:
   - Custom hooks catch use case errors
   - Context stores error state
   - Components display user-friendly error messages via toast notifications
   - Never exposes implementation details (stack traces, internal error codes)

**Error Types Handled:**
- Network errors (offline, timeout)
- HTTP errors (4xx, 5xx)
- Validation errors (form validation)
- Business rule violations (endDate before startDate)

**User Experience:**
- Toast notifications for transient errors
- Error alerts for critical errors
- Loading states during async operations
- Empty states when no data is available

## Data Validation Strategy

### Frontend vs Backend Responsibilities

**Frontend Validation (Client-Side):**
- **Purpose**: Immediate user feedback, better UX
- **Tools**: Zod schemas with React Hook Form
- **Scope**:
  - Required fields
  - Format validation (email, date format)
  - Business rules (endDate > startDate, price ≥ 0)
  - Type checking (TypeScript + runtime validation)

**Backend Validation (Server-Side):**
- **Purpose**: Security, data integrity, single source of truth
- **Assumption**: Backend validates all data before persistence
- **Frontend Trust**: Frontend never trusts API data blindly

**Validation Layers:**

1. **Schema Validation** (`shared/utils/validation.ts`):
   - Zod schemas for type-safe validation
   - Reusable across forms and API responses

2. **Form Validation** (`presentation/components/EventForm.tsx`):
   - React Hook Form integration
   - Real-time validation feedback
   - Prevents invalid form submission

3. **Domain Validation** (`domain/entities/`, `domain/value-objects/`):
   - Business rule enforcement in entities
   - Value objects validate their own constraints

**Example Flow:**
```
User Input → Form Schema (Zod) → Domain Entity → API → Backend Validation
```

## Scalability Considerations

### How the Application Would Scale

#### Adding New Features

1. **New Entity (e.g., "Venues")**:
   - Add `domain/entities/Venue.ts`
   - Add `domain/repositories/IVenueRepository.ts`
   - Add `application/venues/*UseCase.ts` files
   - Add `infrastructure/api/venueRepository.ts`
   - Add `presentation/pages/VenuesList.tsx`
   - No changes to existing code

2. **New Feature (e.g., "Event Categories")**:
   - Extend `Event` entity with category
   - Add category filtering to `shared/utils/eventUtils.ts`
   - Add UI components for category selection
   - Existing code remains unchanged

#### Adding More Entities

The architecture supports multiple entities without coupling:
- Each entity has its own domain, use cases, and repository
- Shared utilities in `shared/` are reusable
- Context providers can be added per domain (e.g., `VenueContext`)

#### Performance Optimization

1. **Code Splitting**: Route-based code splitting (React.lazy)
2. **Memoization**: React.memo, useMemo, useCallback for expensive operations
3. **Virtualization**: For large lists (react-window)
4. **Caching**: Context caches API responses, reducing redundant calls
5. **Optimistic Updates**: Immediate UI feedback without waiting for API

#### Team Scalability

- **Clear Boundaries**: Teams can work on different layers independently
- **Type Safety**: TypeScript prevents integration issues
- **Documentation**: Architecture is self-documenting through structure

## Security & Robustness

### Security Measures

1. **Input Sanitization**:
   - All user input is validated with Zod schemas
   - HTML sanitization utility (`shared/utils/sanitize.ts`) prevents XSS
   - No direct DOM manipulation with user data

2. **Authentication**:
   - JWT tokens stored in localStorage (consider httpOnly cookies for production)
   - Protected routes redirect unauthenticated users
   - Token expiration handling

3. **Error Message Security**:
   - Generic error messages for users
   - Detailed errors only in development mode
   - No stack traces or internal details exposed

4. **API Security**:
   - Centralized API client with interceptors
   - Automatic token injection in headers
   - CORS handling

### Robustness Measures

1. **Edge Case Handling**:
   - Empty states (no events, no search results)
   - Invalid dates (handled by DateRange value object)
   - Network failures (retry logic, offline detection)
   - Partial failures (some operations succeed, others fail)

2. **State Consistency**:
   - Optimistic updates with rollback on failure
   - Loading states prevent duplicate submissions
   - Form validation prevents invalid states

3. **Data Integrity**:
   - TypeScript prevents type errors
   - Runtime validation with Zod
   - Domain entities enforce business rules

4. **User Experience**:
   - Loading skeletons during data fetch
   - Error boundaries for component failures
   - Toast notifications for user feedback
   - Responsive design for all screen sizes

## Technical Decisions

### Why TypeScript?

- **Type Safety**: Catches errors at compile time
- **Developer Experience**: Better IDE support, autocomplete
- **Refactoring**: Safe refactoring with type checking
- **Documentation**: Types serve as inline documentation

### Why React Hook Form + Zod?

- **Performance**: Minimal re-renders compared to controlled components
- **Validation**: Zod provides runtime validation with TypeScript types
- **Developer Experience**: Less boilerplate, better DX
- **Type Safety**: Form data types inferred from Zod schemas

### Why Tailwind CSS + shadcn/ui?

- **Utility-First**: Rapid development without custom CSS
- **Component Library**: shadcn/ui provides accessible, customizable components
- **Bundle Size**: Only used utilities are included
- **Consistency**: Design system enforced through Tailwind config

### Why Vite Instead of Next.js?

**Decision**: Use Vite with React instead of Next.js for this application.

**Reasoning**:

1. **Application Type**: This is a Single Page Application (SPA) focused on event management - a dashboard-style application, not a content-heavy website
2. **No SSR Requirements**: 
   - No need for Server-Side Rendering (SSR) - all content is dynamic and user-specific
   - No SEO requirements - this is an authenticated application behind login
   - No landing pages or marketing pages that would benefit from SSR
3. **Simplicity & Performance**:
   - Vite provides faster development experience with instant HMR
   - Simpler build configuration for SPA use case
   - Smaller bundle size without Next.js routing and SSR overhead
   - Direct control over routing with React Router
4. **Development Speed**:
   - Faster build times during development
   - Less abstraction - more direct control over the application
   - Better suited for internal tools and management dashboards
5. **Architecture Fit**:
   - Clean Architecture works better with pure React SPA
   - No need for Next.js API routes (using external API)
   - Client-side state management is sufficient for this use case

**When Next.js Would Be Better**:
- Public-facing websites requiring SEO
- Content-heavy applications with blog/marketing pages
- Applications needing SSR for performance
- Applications requiring API routes in the same codebase

**Conclusion**: For a management dashboard/SPA like this event management system, React + Vite provides the optimal balance of simplicity, performance, and developer experience without unnecessary complexity.

### Why JSON Server (Mock API)?

- **Development Speed**: No backend setup required for frontend development
- **API Contract**: Defines expected API structure
- **Easy Migration**: Can swap to real API by changing base URL
- **Note**: In production, this would be replaced with a real REST API (Java/Spring Boot as per requirements)

## Project Setup

### Prerequisites

- Node.js 18+ and npm/pnpm

### Installation

```bash
# Install dependencies
npm install

# Start JSON Server (mock API) in one terminal
npm run json-server

# Start development server in another terminal
npm run dev
```

### Access

- Application: http://localhost:5173
- Mock API: http://localhost:3001

### Test Credentials

From `db.json`:
- Email: `admin@example.com`, Password: `admin123`
- Email: `user@example.com`, Password: `user123`

## Build & Deployment

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Code Quality

- **Linting**: ESLint with TypeScript rules
- **Type Checking**: Strict TypeScript configuration
- **Code Style**: Consistent formatting and naming conventions
- **Architecture**: Enforced through folder structure and imports

## Future Improvements

1. **Testing**: Add unit tests (Jest) and integration tests (React Testing Library)
2. **Error Monitoring**: Integrate Sentry or similar for production error tracking
3. **Performance**: Add React Query for advanced caching and synchronization
4. **Accessibility**: Enhance ARIA labels and keyboard navigation
5. **Internationalization**: Add i18n support for multiple languages

