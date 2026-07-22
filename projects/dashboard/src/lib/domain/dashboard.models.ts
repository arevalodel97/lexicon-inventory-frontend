import type { DashboardSummaryResponse, LowStockAlertResponse } from 'api-contracts';
import type { LoadState } from 'shared';

export interface DashboardState {
  summary: LoadState<DashboardSummaryResponse>;
  lowStockAlerts: LoadState<LowStockAlertResponse[]>;
}
