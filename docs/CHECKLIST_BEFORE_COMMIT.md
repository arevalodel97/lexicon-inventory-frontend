# Checklist: Before Commit

Run these checks before committing:

## TypeScript
```bash
ng build api-contracts
ng build shared
ng build api-client
ng build auth
ng build users
ng build roles
ng build permissions
ng build categories
ng build products
ng build inventory
ng build dashboard
ng build realtime
ng build i18n
ng build ui
ng build core
ng build testing
```

## Apps
```bash
ng build web-admin
ng build mobile-app
```

## Tests
```bash
ng test auth
ng test shared
ng test api-contracts
ng test users
ng test roles
ng test permissions
ng test categories
ng test products
ng test inventory
ng test dashboard
ng test realtime
ng test web-admin
ng test mobile-app
```

## Manual Review
- [ ] No `any` types
- [ ] No hardcoded visible text
- [ ] All imports use `import type` for type-only imports
- [ ] No unused imports
- [ ] No commented-out code
- [ ] No `console.log` in production code
- [ ] I18N keys exist in both `es/` and `en/`
- [ ] Permission checks on all restricted actions
