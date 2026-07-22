# Checklist: New Feature

Before considering a new feature complete, verify:

## Contracts & Types
- [ ] API contract types added to `api-contracts/models/{domain}.types.ts`
- [ ] Types exported from `models/index.ts` and `public-api.ts`
- [ ] Types match backend contract exactly (no extra fields)

## API Client
- [ ] New client class in `api-client/infrastructure/{domain}-api-client.ts`
- [ ] Methods match backend endpoints one-to-one
- [ ] Query params encoded correctly
- [ ] Exported from `infrastructure/index.ts` and `public-api.ts`

## Domain Layer
- [ ] State interfaces defined in `{feature}/domain/{feature}.models.ts`
- [ ] `LoadState<T>` used for async data
- [ ] `PaginationState` used for paginated data

## Application Layer
- [ ] Store created in `{feature}/application/{feature}.store.ts`
- [ ] Store uses `signal()` with readonly exposure
- [ ] Methods return promises for component await

## Presentation (Web Admin)
- [ ] List page with loading, empty, error states
- [ ] Create/edit dialog or page
- [ ] Delete confirmation
- [ ] Permission-aware buttons and routes
- [ ] All text via i18n keys

## Presentation (Mobile)
- [ ] Mobile-optimized pages if applicable
- [ ] Ionic components used

## I18N
- [ ] All new keys added to both `es/` and `en/` files
- [ ] No hardcoded text in templates or TypeScript
- [ ] Error messages use existing error keys where possible

## Permissions
- [ ] Route guarded with correct permission
- [ ] Buttons hidden/disabled based on permissions
- [ ] Menu items conditionally shown

## Tests
- [ ] Store methods tested (success + error)
- [ ] Permission logic tested
- [ ] Component renders without errors
- [ ] No visible hardcoded text

## Build
- [ ] `ng build {feature-lib}` succeeds
- [ ] `ng build {app}` succeeds
- [ ] No TypeScript errors
