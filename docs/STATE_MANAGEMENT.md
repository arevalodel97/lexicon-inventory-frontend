# State Management

## Strategy
- **Angular Signals** for synchronous state (store internal state)
- **RxJS** for async event streams (realtime, language changes)
- **Promise-based** store methods for component consumption

## Store Pattern
Every feature store follows this pattern:
```typescript
@Injectable({ providedIn: 'root' })
export class SomeStore {
  private readonly signal = signal<SomeState>(initialState);
  readonly view = this.signal.asReadonly(); // Exposed as readonly

  async loadData(): Promise<void> { /* ... */ }
  async createData(request): Promise<Data | null> { /* ... */ }
}
```

## State Shape Per Feature
| Feature | List State | Detail State | Form State | Extra |
|---------|-----------|-------------|------------|-------|
| auth | — | `AuthState` | — | — |
| users | `UsersListState` | `UserDetailState` | `UserFormState` | temp permissions |
| roles | `RolesListState` | `RoleDetailState` | `RoleFormState` | — |
| permissions | `PermissionsListState` | — | — | — |
| categories | `CategoriesListState` | `CategoryDetailState` | `CategoryFormState` | — |
| products | `ProductsListState` | `ProductDetailState` | `ProductFormState` | barcode lookup |
| inventory | `InventoryListState` | `MovementDetailState` | `MovementFormState` | action state |
| dashboard | — | — | — | `DashboardState` |
| realtime | — | — | — | ConnectionStatus |

## Loading States
All async data uses `LoadState<T>`:
```typescript
interface LoadState<T> {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: T | null;
  error: string | null;
}
```

Components render based on `status`:
- `idle` → nothing yet loaded
- `loading` → show spinner/skeleton
- `success` → show data
- `error` → show error message with retry
