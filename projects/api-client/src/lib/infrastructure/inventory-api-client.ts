import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { PageResponse, ApiId } from 'api-contracts';
import type {
  InventoryMovementResponse,
  CreateInventoryMovementRequest,
  InventoryMovementQueryParams,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class InventoryApiClient extends ApiClientBase {
  private static readonly PATH = '/inventory';

  constructor() {
    const http = inject(HttpClient);
    super(http, InventoryApiClient.PATH);
  }

  createMovement(request: CreateInventoryMovementRequest): Observable<InventoryMovementResponse> {
    return this.http.post<InventoryMovementResponse>(this.buildUrl('movements'), request);
  }

  confirmMovement(publicId: ApiId): Observable<InventoryMovementResponse> {
    return this.http.post<InventoryMovementResponse>(
      this.buildUrl(`movements/${publicId}/confirm`),
      {}
    );
  }

  cancelMovement(publicId: ApiId): Observable<InventoryMovementResponse> {
    return this.http.post<InventoryMovementResponse>(
      this.buildUrl(`movements/${publicId}/cancel`),
      {}
    );
  }

  findMovements(params: InventoryMovementQueryParams = {}): Observable<PageResponse<InventoryMovementResponse>> {
    return this.http.get<PageResponse<InventoryMovementResponse>>(this.buildUrl('movements'), {
      params: this.encodeParams({
        page: params.page,
        size: params.size,
        sortBy: params.sortBy,
        sortDirection: params.sortDirection,
        productPublicId: params.productPublicId,
        movementType: params.movementType,
        status: params.status,
        referenceNumber: params.referenceNumber,
        startDate: params.startDate,
        endDate: params.endDate,
      }),
    });
  }

  findMovementById(publicId: ApiId): Observable<InventoryMovementResponse> {
    return this.http.get<InventoryMovementResponse>(this.buildUrl(`movements/${publicId}`));
  }
}
