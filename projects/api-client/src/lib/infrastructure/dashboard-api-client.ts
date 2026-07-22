import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type {
  DashboardSummaryResponse,
  LowStockAlertResponse,
} from 'api-contracts';
import { ApiClientBase } from './api-client-base';

@Injectable({ providedIn: 'root' })
export class DashboardApiClient extends ApiClientBase {
  private static readonly PATH = '/dashboard';

  constructor() {
    const http = inject(HttpClient);
    super(http, DashboardApiClient.PATH);
  }

  getSummary(timeRange?: string): Observable<DashboardSummaryResponse> {
    const params = timeRange ? { timeRange } : undefined;
    return this.http.get<DashboardSummaryResponse>(this.buildUrl('summary'), { params });
  }

  getLowStockAlerts(): Observable<LowStockAlertResponse[]> {
    return this.http.get<LowStockAlertResponse[]>(this.buildUrl('low-stock-alerts'));
  }
}
