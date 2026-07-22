import { Injectable, inject } from '@angular/core';
import { RealtimeClient } from '../infrastructure/realtime.client';
import { AuthStore } from 'auth';
import { BehaviorSubject, Observable } from 'rxjs';
import type {
  StockUpdatePayload,
  InventoryMovementPayload,
  LowStockAlertPayload,
} from 'api-contracts';
import type { SubscriptionHandle } from '../domain/realtime.types';

@Injectable({ providedIn: 'root' })
export class RealtimeFacade {
  private readonly client = inject(RealtimeClient);
  private readonly authStore = inject(AuthStore);

  private stockSubject = new BehaviorSubject<StockUpdatePayload | null>(null);
  readonly stockUpdates$: Observable<StockUpdatePayload | null> = this.stockSubject.asObservable();

  private movementSubject = new BehaviorSubject<InventoryMovementPayload | null>(null);
  readonly movementUpdates$: Observable<InventoryMovementPayload | null> = this.movementSubject.asObservable();

  private alertSubject = new BehaviorSubject<LowStockAlertPayload | null>(null);
  readonly alertUpdates$: Observable<LowStockAlertPayload | null> = this.alertSubject.asObservable();

  connect(): void {
    const token = this.authStore.accessToken();
    this.client.configure({ wsEndpoint: 'http://localhost:8080/ws' });
    this.client.connect(token);

    this.client.subscribe<StockUpdatePayload>('/topic/stock', (envelope) => {
      if (envelope.eventType === 'STOCK_UPDATE') {
        this.stockSubject.next(envelope.payload as StockUpdatePayload);
      }
    });

    this.client.subscribe<InventoryMovementPayload>('/topic/inventory', (envelope) => {
      if (envelope.eventType === 'INVENTORY_MOVEMENT') {
        this.movementSubject.next(envelope.payload as InventoryMovementPayload);
      }
    });

    this.client.subscribe<LowStockAlertPayload>('/topic/alerts', (envelope) => {
      if (envelope.eventType === 'LOW_STOCK_ALERT') {
        this.alertSubject.next(envelope.payload as LowStockAlertPayload);
      }
    });
  }

  subscribeStock(productPublicId: string): SubscriptionHandle {
    return this.client.subscribe<StockUpdatePayload>(
      `/topic/stock/${productPublicId}`,
      (envelope) => {
        this.stockSubject.next(envelope.payload as StockUpdatePayload);
      }
    );
  }

  disconnect(): void {
    this.client.disconnect();
  }
}
