import type { ApiId } from './shared.types';

export interface DashboardSummaryResponse {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  totalCategories: number;
  totalMovements: number;
  totalInventoryValue: number;
}

export interface LowStockAlertResponse {
  productPublicId: ApiId;
  productName: string;
  sku: string;
  currentStock: number;
  minimumStock: number;
}
