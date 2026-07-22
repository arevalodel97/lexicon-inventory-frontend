import type { IsoDateTimeString } from './shared.types';

export type RealtimeEventType = 'STOCK_UPDATE' | 'INVENTORY_MOVEMENT' | 'LOW_STOCK_ALERT' | string;

export interface RealtimeEventEnvelope<TPayload = Record<string, unknown>> {
  eventType: RealtimeEventType;
  resourceId: string;
  payload: TPayload;
  timestamp: IsoDateTimeString;
}

export interface StockUpdatePayload {
  productPublicId: string;
  productName: string;
  previousStock: number;
  newStock: number;
  minimumStock: number;
}

export interface InventoryMovementPayload {
  movementPublicId: string;
  productPublicId: string;
  productName: string;
  movementType: string;
  quantity: number;
  status: string;
}

export interface LowStockAlertPayload {
  productPublicId: string;
  productName: string;
  sku: string;
  currentStock: number;
  minimumStock: number;
}
