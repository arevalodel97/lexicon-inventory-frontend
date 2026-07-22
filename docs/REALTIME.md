# Realtime (WebSocket)

## Architecture
```
RealtimeClient (infrastructure)
  └── SockJS → STOMP connection
  └── Typed topic subscriptions
  └── Auto-reconnect with configurable attempts

RealtimeFacade (application)
  └── Wraps RealtimeClient
  └── Exposes typed Observables per event type
  └── Connects on auth success
  └── Disconnects on logout
```

## Usage
Components subscribe to facade observables:
```typescript
// In a component
private realtime = inject(RealtimeFacade);

// Subscribe to stock updates
this.realtime.stockUpdates$.pipe(
  filter(Boolean)
).subscribe(update => {
  // update is StockUpdatePayload
});

// Subscribe to specific product stock
this.realtime.subscribeStock(productPublicId);
```

## Connection Lifecycle
1. `AuthFacade.login()` succeeds → `RealtimeFacade.connect()`
2. `RealtimeClient.connect(token)` → SockJS + STOMP handshake
3. Subscribe to topics → typed event envelopes
4. `AuthFacade.logout()` → `RealtimeFacade.disconnect()`
5. On disconnect → auto-reconnect up to 10 attempts (5s delay)

## Topics
| Topic | Event Type | Payload Type |
|-------|-----------|-------------|
| `/topic/stock/{id}` | `STOCK_UPDATE` | `StockUpdatePayload` |
| `/topic/inventory` | `INVENTORY_MOVEMENT` | `InventoryMovementPayload` |
| `/topic/alerts` | `LOW_STOCK_ALERT` | `LowStockAlertPayload` |

## Event Envelope
```typescript
interface RealtimeEventEnvelope<TPayload> {
  eventType: RealtimeEventType;
  resourceId: string;
  payload: TPayload;
  timestamp: IsoDateTimeString;
}
```
