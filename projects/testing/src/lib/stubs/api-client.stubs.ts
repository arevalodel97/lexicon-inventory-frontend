import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export function createApiClientStub<T extends object>(overrides: Partial<T> = {}): T {
  return {
    ...overrides,
  } as T;
}

@Injectable()
export class AuthApiClientStub {
  login(): Observable<unknown> { return of({}); }
  register(): Observable<void> { return of(void 0); }
  refresh(): Observable<unknown> { return of({}); }
  logout(): Observable<void> { return of(void 0); }
  changePassword(): Observable<void> { return of(void 0); }
}

@Injectable()
export class DashboardApiClientStub {
  getSummary(): Observable<unknown> {
    return of({
      totalProducts: 500,
      activeProducts: 480,
      lowStockProducts: 12,
      totalCategories: 15,
      totalMovementsToday: 34,
      totalInventoryValue: 1250000.50,
    });
  }
  getLowStockAlerts(): Observable<unknown[]> {
    return of([
      { productPublicId: 'p1', productName: 'Product A', sku: 'SKU-001', currentStock: 3, minimumStock: 5 },
    ]);
  }
}
