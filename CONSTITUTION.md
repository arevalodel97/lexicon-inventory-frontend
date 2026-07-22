# CONSTITUTION.md — Lexicon Inventory Frontend

## 1. TypeScript Strictness
- `strict: true` always
- `noImplicitAny: true` always
- `noImplicitReturns: true` always
- `noUnusedLocals: true` always
- `noUnusedParameters: true` always
- Zero `any` types in the codebase
- Zero `as` casts to bypass typing (except in test stubs)

## 2. I18N First
- No visible hardcoded text anywhere
- All strings via `translate.instant()` or `translate.get()` or `| translate` pipe
- Translation files organized by domain
- Both `es` and `en` maintained equally

## 3. Architecture Boundaries
- **Domain layer**: Pure TypeScript types, no Angular deps
- **Application layer**: Stores (signals), facades (Observable-based orchestration)
- **Infrastructure layer**: HTTP clients, WebSocket clients, storage
- **Presentation layer**: Components, pages, dialogs — ONLY in apps

Never:
- Import presentation into domain
- Call HttpClient from presentation
- Place business logic in components

## 4. API Contract Immutability
- `api-contracts` types match backend exactly
- If backend changes, update contracts first
- API clients implement one-to-one mapping of backend endpoints
- Never add extra fields to request/response types

## 5. State Management
- Angular Signals for synchronous state (`AuthStore`, feature stores)
- RxJS BehaviorSubject for async/event streams (realtime, language)
- Stores expose readonly signals
- Components consume stores, never orchestrate workflows

## 6. Permission Enforcement
- Route-level via `PermissionGuard.withPermission()`
- UI-level via `AuthStore.hasPermission()` in templates
- Buttons, menu items, dialogs must be permission-aware
- Never rely only on route guards

## 7. Error Handling
- Centralized error mapping in `shared/utils/error-mapper.ts`
- `ErrorResponse` types from `api-contracts`
- Field-level validation errors supported
- User-facing messages through i18n only

## 8. Pagination Standard
- All list pages use `PaginationState` from `shared/utils/pagination.helper.ts`
- All list pages support: loading, empty, error states
- Filters and sorting where API supports them

## 9. Code Quality Gates
- Before commit: `ng build {project}` must pass
- Before commit: `ng test {project}` must pass
- All new code must follow this constitution
- No merge without meeting these rules
