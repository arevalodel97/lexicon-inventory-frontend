# Lexicon Inventory Frontend

Inventory management system frontend — Angular 21+ monorepo with web admin panel and Ionic mobile app.

## Quick Start

```bash
npm install
ng serve web-admin    # http://localhost:4200
ng serve mobile-app   # http://localhost:4201
```

## Backend
Requires the Spring Boot backend running at `http://localhost:8080` (API prefix `/api/v1`).

## Project Structure

| Location | Purpose |
|----------|---------|
| `projects/web-admin/` | Admin SPA (Angular Material) |
| `projects/mobile-app/` | Mobile app (Ionic) |
| `projects/api-contracts/` | Backend DTO type definitions |
| `projects/api-client/` | Typed HTTP client wrappers |
| `projects/auth/` | Authentication, guards, JWT interceptor |
| `projects/shared/` | Pagination, error mapping, notifications |
| `projects/users/` | Users feature store |
| `projects/roles/` | Roles feature store |
| `projects/permissions/` | Permissions feature store |
| `projects/categories/` | Categories feature store |
| `projects/products/` | Products feature store |
| `projects/inventory/` | Inventory feature store |
| `projects/dashboard/` | Dashboard feature store |
| `projects/realtime/` | WebSocket/STOMP realtime client |
| `projects/i18n/` | ngx-translate configuration |
| `projects/ui/` | Shared UI components |
| `projects/testing/` | Test stubs and utilities |
| `i18n/` | Translation files (Spanish/English) |
| `docs/` | Architecture and process documentation |

## Documentation
- `docs/FRONTEND_ARCHITECTURE.md` — Architecture overview
- `docs/API_INTEGRATION.md` — API client details
- `docs/I18N_RULES.md` — Internationalization rules
- `docs/STATE_MANAGEMENT.md` — State management strategy
- `docs/REALTIME.md` — WebSocket realtime guide
- `docs/TESTING_RULES.md` — Testing standards
- `docs/CODING_STANDARDS.md` — Code conventions
- `AGENTS.md` — Quick reference for AI agents
- `CONSTITUTION.md` — Immutable project rules

## Build

```bash
ng build web-admin
ng build mobile-app
```

## Test

```bash
ng test web-admin
ng test auth
ng test shared
```
