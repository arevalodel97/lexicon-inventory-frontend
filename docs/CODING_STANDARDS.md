# Coding Standards

## TypeScript
- Strict mode, no `any`, no implicit returns
- Prefer `interface` over `type` for objects
- Use `type` for unions, intersections, and mapped types
- Named exports only (no default exports)
- Import types with `import type` when only used for typing

## Angular
- Standalone components only (no NgModules in apps)
- `inject()` function over constructor injection
- Signals for state, `@Input()` / `@Output()` for component API
- `OnPush` change detection where beneficial
- Use new control flow (`@if`, `@for`, `@switch`)

## Naming
- Files: `kebab-case.ts`
- Components: `PascalCase` + suffix (`UsersPageComponent`)
- Services/Stores/Facades: `PascalCase` + suffix (`AuthStore`)
- Interfaces: `PascalCase` (no `I` prefix)
- Enums: Not used; prefer union types
- Constants: `UPPER_SNAKE_CASE`

## File Organization
- One class/interface per file
- Barrel exports from `index.ts` in each directory
- Library public API via `public-api.ts`

## Imports
- External libs first, then internal libs, then relative
- Group by: Angular → third-party → `api-contracts` → `api-client` → `shared` → other libs → relative

## Component Structure
```typescript
@Component({
  selector: 'lex-admin-user-list',  // prefix: lex-admin or lex-mobile
  standalone: true,
  imports: [...],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent {
  // 1. Injected services
  // 2. Input signals
  // 3. Output emitters
  // 4. Local state
  // 5. Computed values
  // 6. Lifecycle hooks
  // 7. Methods
}
```

## SCSS
- Component-scoped styles
- Use Angular Material / Ionic theming
- Tailwind only for focused utility classes
- No inline styles
