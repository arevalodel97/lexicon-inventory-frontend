# Backend Contract Notes

## API Base
- `http://localhost:8080/api/v1`

## Key Behaviors
1. **Inventory movements start as PENDING** — Stock is NOT affected until CONFIRMED
2. **Token refresh rotates tokens** — Old refresh token is invalidated after refresh
3. **Registration creates VIEWER role by default** — No admin roles on register
4. **Dashboard access** — `DASHBOARD_READ` or `DASHBOARD_VIEW` grant access
5. **Temporary permissions** — Time-bounded permission grants with start/end dates

## Status Codes
| Status | Meaning |
|--------|---------|
| 200 | Success with body |
| 201 | Created with body |
| 204 | Success, no body |
| 400 | Validation error |
| 401 | Authentication required/failed |
| 403 | Access denied (insufficient permissions) |
| 404 | Resource not found |
| 409 | Business conflict (duplicate, insufficient stock, etc.) |

## Common Error Codes
- `VALIDATION_ERROR` — Request body validation failed
- `AUTHENTICATION_ERROR` — Bad credentials
- `AUTHENTICATION_REQUIRED` — No token provided
- `ACCESS_DENIED` — Insufficient permissions
- `RESOURCE_NOT_FOUND` — Entity not found
- `USERNAME_TAKEN` — Duplicate username
- `EMAIL_TAKEN` — Duplicate email
- `INSUFFICIENT_STOCK` — Not enough stock for movement
- `INVALID_MOVEMENT_STATUS` — Cannot confirm/cancel in current status
- `INTERNAL_ERROR` — Unexpected server error

## Validation Error Details
```json
{
  "details": [
    { "field": "username", "message": "must not be blank" },
    { "field": "email", "message": "must be a well-formed email address" }
  ]
}
```

## Permissions
See `api-contracts/src/lib/models/shared.types.ts` for `PermissionName` union type.
