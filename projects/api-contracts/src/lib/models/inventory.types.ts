import type { ApiId, IsoDateTimeString, PaginationParams } from './shared.types';

export type InventoryMovementType = 'INBOUND' | 'OUTBOUND' | 'RETURN';
export type InventoryMovementStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface InventoryMovementResponse {
  publicId: ApiId;
  productPublicId: ApiId;
  productName: string;
  movementType: InventoryMovementType;
  quantity: number;
  unitPrice: number;
  referenceNumber: string;
  notes: string;
  status: InventoryMovementStatus;
  performedByPublicId: ApiId;
  performedByName: string;
  createdAt: IsoDateTimeString;
}

export interface CreateInventoryMovementRequest {
  productPublicId: ApiId;
  movementType: InventoryMovementType;
  quantity: number;
  unitPrice?: number;
  referenceNumber?: string;
  notes?: string;
}

export interface InventoryMovementQueryParams extends PaginationParams {
  productPublicId?: string;
  movementType?: string;
  status?: string;
  referenceNumber?: string;
  startDate?: string;
  endDate?: string;
}
