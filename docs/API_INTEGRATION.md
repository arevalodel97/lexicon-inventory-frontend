# API Integration

## Backend Details
- **Base URL:** `http://localhost:8080`
- **API Prefix:** `/api/v1`
- **Auth:** JWT Bearer token
- **Content-Type:** `application/json`

## API Client Layer
All HTTP calls go through typed clients in `projects/api-client/src/lib/infrastructure/`:

| Client | Base Path | Operations |
|--------|-----------|------------|
| `AuthApiClient` | `/auth` | login, register, refresh, logout, changePassword |
| `UsersApiClient` | `/users` | CRUD, toggleActive, assignRoles, temporaryPermissions |
| `RolesApiClient` | `/roles` | CRUD, findAllAll |
| `PermissionsApiClient` | `/permissions` | findAll, findAllAll |
| `CategoriesApiClient` | `/categories` | CRUD, toggleActive, findAllAll |
| `ProductsApiClient` | `/products` | CRUD, toggleActive, findByBarcode |
| `InventoryApiClient` | `/inventory` | createMovement, confirm, cancel, findMovements |
| `DashboardApiClient` | `/dashboard` | getSummary, getLowStockAlerts |

## Request/Response Flow
```
Component -> Store -> API Client -> HttpClient -> Backend
                                         |
                                   authInterceptor
                                  (attaches token,
                                   handles 401 refresh)
```

## Auth Interceptor
- Attaches `Authorization: Bearer <token>` to all `/api/v1` requests
- Skips auth endpoints (login, register, refresh)
- On 401: attempts token refresh, retries request
- On refresh failure: clears auth, redirects to login

## Error Handling
1. Backend returns `ErrorResponse` with `errorCode`, `status`, optional `details`
2. `mapHttpError()` converts HTTP status to `MappedError` with `i18nKey`
3. Components use `NotificationsService.httpError()` for user feedback
4. Field-level validation errors extracted from `details[]`

## Pagination
All list endpoints return `PageResponse<T>`:
```typescript
interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
```

## Realtime (WebSocket)
- **Transport:** SockJS → STOMP
- **Endpoint:** `http://localhost:8080/ws`
- **Topics:**
  - `/topic/stock/{productPublicId}` → `STOCK_UPDATE`
  - `/topic/inventory` → `INVENTORY_MOVEMENT`
  - `/topic/alerts` → `LOW_STOCK_ALERT`
- **Message envelope:**
  ```json
  {
    "eventType": "STOCK_UPDATE",
    "resourceId": "uuid",
    "payload": {},
    "timestamp": "ISO 8601"
  }
  ```
