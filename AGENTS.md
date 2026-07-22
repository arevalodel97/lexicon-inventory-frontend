# AGENTS.md — Lexicon Inventory Frontend

## Project Overview
Lexicon Inventory is a warehouse/inventory management system. This is the **frontend monorepo** built with Angular 21+ and Ionic 8+. It integrates with a Spring Boot backend at `http://localhost:8080/api/v1`.

## Quick Start
```bash
npm install
ng serve web-admin    # http://localhost:4200
ng serve mobile-app   # http://localhost:4201
```

## Architecture
- **Monorepo type:** Angular CLI multi-project workspace (NOT Nx)
- **Projects live under:** `projects/`
- **Build output:** `dist/{project-name}/`

### Projects
| Project | Type | Purpose |
|---------|------|---------|
| web-admin | Application | Admin panel SPA |
| mobile-app | Application | Ionic mobile app |
| api-contracts | Library | Type-only DTO contracts |
| api-client | Library | Typed HTTP clients |
| auth | Library | Auth store, facade, guard, interceptor |
| shared | Library | Pagination, error-mapping, notifications |
| core | Library | Core services |
| users | Library | Users feature store |
| roles | Library | Roles feature store |
| permissions | Library | Permissions feature store |
| categories | Library | Categories feature store |
| products | Library | Products feature store |
| inventory | Library | Inventory feature store |
| dashboard | Library | Dashboard feature store |
| realtime | Library | SockJS/STOMP WebSocket client |
| i18n | Library | ngx-translate setup |
| ui | Library | Shared UI components |
| testing | Library | Test stubs and utilities |

## Code Organization Per Feature Library
```
projects/{feature}/src/lib/
  domain/          # State interfaces, models, pure helpers
  application/     # Stores, facades, orchestration
  infrastructure/  # API clients, storage adapters
  presentation/    # Components, pages, dialogs (only in apps)
```

## Forbidden Patterns
- NO `any` — use strict types always
- NO `implicit any`
- NO hardcoded visible text — use i18n keys
- NO business logic in components
- NO direct `HttpClient` calls in components — use API clients
- NO raw STOMP payload parsing in components — use realtime facade
- NO duplicated auth logic
- NO duplicated pagination logic
- NO duplicated permission logic
- NO mixing contracts code with presentation code

## Build Commands
```bash
ng build web-admin
ng build mobile-app
ng build api-contracts    # Build a library first for path resolution
ng build api-client
ng build shared
ng build auth
# ... then the app
```

## Testing
```bash
ng test web-admin
ng test auth
ng test shared
```

## I18N
- Default language: Spanish (es)
- All keys in `i18n/{es,en}/*.json`
- Language selector in header
- No hardcoded strings in templates

## Permission Model
See `projects/api-contracts/src/lib/models/shared.types.ts` for `PermissionName` union type.
- Route guards check permissions
- UI buttons/dialogs check permissions via `AuthStore.hasPermission()`
- Dashboard access: `DASHBOARD_READ` or `DASHBOARD_VIEW`
