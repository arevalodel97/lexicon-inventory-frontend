# Testing Rules

## Test Runner
- **Vitest** via `@angular/build:unit-test` builder
- Run: `ng test {project-name}`

## Test Organization
- Each library/app has its own `tsconfig.spec.json`
- Test files co-located with source: `*.spec.ts` next to `*.ts`
- Test stubs in `projects/testing/src/lib/stubs/`

## What Must Be Tested
1. **Stores** — load, create, update, delete flows (success + error)
2. **Facades** — orchestration logic, auth refresh flow
3. **Guards** — route activation logic, permission checks
4. **Interceptors** — token attachment, 401 handling, refresh behavior
5. **Error mapper** — status-to-i18n-key mapping, validation details
6. **Pagination helpers** — page navigation, sort toggling
7. **Realtime client** — connection, subscription, parsing

## Testing Stubs
Available in `projects/testing/src/lib/stubs/`:
- `AuthStoreStub` — mock auth state and permissions
- `ApiClientStubs` — mock HTTP responses
- `TranslateStub` — mock translation service
- `NotificationsStub` — mock snack bar

## Forbidden in Tests
- No real HTTP calls (mock API clients)
- No real WebSocket connections (mock realtime client)
- No testing implementation details (test behavior, not internals)
- No hardcoded visible text in assertions (use i18n keys)

## E2E Tests (Minimal)
- Login flow
- Language switch
- One CRUD flow (categories or products)
- One inventory flow (create + confirm movement)
