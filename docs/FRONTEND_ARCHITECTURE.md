# Frontend Architecture

## Overview
Lexicon Inventory uses an Angular CLI multi-project workspace with a feature-first architecture and clean internal separation per feature.

## Project Structure
```
lexicon-inventory-frontend/
├── angular.json            # Workspace config (2 apps + 16 libs)
├── tsconfig.json           # Root TS config with path mappings
├── i18n/                   # Translation files (es/, en/)
├── docs/                   # Documentation
├── projects/
│   ├── web-admin/          # Admin SPA (Angular Material)
│   ├── mobile-app/         # Mobile app (Ionic)
│   ├── api-contracts/      # Backend DTO types (models/)
│   ├── api-client/         # HTTP client wrappers (infrastructure/)
│   ├── auth/               # Auth domain + application + infrastructure
│   ├── shared/             # Cross-cutting utilities (utils/)
│   ├── core/               # Core services
│   ├── users/              # Users feature (domain + application)
│   ├── roles/              # Roles feature
│   ├── permissions/        # Permissions feature
│   ├── categories/         # Categories feature
│   ├── products/           # Products feature
│   ├── inventory/          # Inventory feature
│   ├── dashboard/          # Dashboard feature
│   ├── realtime/           # WebSocket/STOMP (domain + application + infrastructure)
│   ├── i18n/               # ngx-translate module setup
│   ├── ui/                 # Shared UI components
│   └── testing/            # Test stubs and builders
```

## Layer Responsibilities

### Domain Layer (`domain/`)
- Pure TypeScript interfaces/enums/types
- No Angular imports
- No business logic that depends on external services
- Examples: `AuthState`, `UsersListState`, `InventoryMovementType`

### Application Layer (`application/`)
- Stores: Angular Signal-based state containers
- Facades: Observable-based orchestration (for async flows)
- Guards: Route protection logic
- Examples: `AuthStore`, `AuthFacade`, `UsersStore`

### Infrastructure Layer (`infrastructure/`)
- HTTP clients: typed wrappers around `HttpClient`
- Realtime clients: SockJS/STOMP connection management
- Storage adapters: localStorage wrappers
- Interceptors: HTTP interceptor functions
- Examples: `AuthApiClient`, `RealtimeClient`, `authInterceptor`

### Presentation Layer (`presentation/`)
- Only in apps (web-admin, mobile-app)
- Pages: routed components
- Components: reusable UI pieces
- Dialogs: modal forms
- Layout: shell components

## Dependency Flow
```
apps ──> libs ──> api-client ──> api-contracts
  │         │
  │         └──> shared
  │
  └──> auth, users, roles, etc.
```

## Key Design Decisions
1. **Signals for state, RxJS for async events** — Stores use signals for synchronous state; facades use BehaviorSubject for event streams
2. **Promise-based store methods** — Store load/create/update methods return promises for component await usage
3. **Hash-based routing** — `withHashLocation()` for web-admin to simplify deployment
4. **SockJS + STOMP** — Compatible with Spring Boot WebSocket broker
5. **ngx-translate** — Mature i18n with lazy-loaded JSON files
