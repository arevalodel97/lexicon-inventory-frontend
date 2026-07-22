import { Injectable, inject } from '@angular/core';
import { signal } from '@angular/core';
import { DashboardApiClient } from 'api-client';
import {
  createInitialLoadState,
  setLoading,
  setSuccess,
  setError,
} from 'shared';
import { firstValueFrom } from 'rxjs';
import type { DashboardState } from '../domain/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardStore {
  private readonly apiClient = inject(DashboardApiClient);

  private readonly stateSignal = signal<DashboardState>({
    summary: createInitialLoadState(),
    lowStockAlerts: createInitialLoadState(),
  });

  readonly state = this.stateSignal.asReadonly();

  readonly summary = () => this.stateSignal().summary;
  readonly lowStockAlerts = () => this.stateSignal().lowStockAlerts;

  async loadSummary(timeRange?: string): Promise<void> {
    this.updateSummary(setLoading);
    try {
      const data = await firstValueFrom(this.apiClient.getSummary(timeRange));
      this.updateSummary((s) => setSuccess(s, data));
    } catch {
      this.updateSummary((s) => setError(s, 'errors.GENERIC'));
    }
  }

  async loadLowStockAlerts(): Promise<void> {
    this.updateAlerts(setLoading);
    try {
      const data = await firstValueFrom(this.apiClient.getLowStockAlerts());
      this.updateAlerts((s) => setSuccess(s, data));
    } catch {
      this.updateAlerts((s) => setError(s, 'errors.GENERIC'));
    }
  }

  async loadAll(timeRange?: string): Promise<void> {
    await Promise.all([this.loadSummary(timeRange), this.loadLowStockAlerts()]);
  }

  private updateSummary(updater: (s: DashboardState['summary']) => DashboardState['summary']): void {
    this.stateSignal.update((state) => ({
      ...state,
      summary: updater(state.summary),
    }));
  }

  private updateAlerts(updater: (s: DashboardState['lowStockAlerts']) => DashboardState['lowStockAlerts']): void {
    this.stateSignal.update((state) => ({
      ...state,
      lowStockAlerts: updater(state.lowStockAlerts),
    }));
  }
}
