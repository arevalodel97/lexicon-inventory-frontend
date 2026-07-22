import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DashboardStore } from 'dashboard';
import { DashboardPageComponent } from './dashboard-page.component';

describe('DashboardPageComponent', () => {
  const mockDashboardStore = {
    state: () => ({
      summary: { loading: false, error: null, value: null },
      lowStockAlerts: { loading: false, error: null, value: [] },
    }),
    loadAll: vi.fn(),
    loadSummary: vi.fn(),
    loadLowStockAlerts: vi.fn(),
    summary: vi.fn().mockReturnValue({ loading: false, error: null, value: null }),
    lowStockAlerts: vi.fn().mockReturnValue({ loading: false, error: null, value: [] }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPageComponent],
      providers: [
        provideTranslateService(),
        { provide: DashboardStore, useValue: mockDashboardStore },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should call loadAll on init with default timeRange', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    fixture.detectChanges();
    expect(mockDashboardStore.loadAll).toHaveBeenCalledWith('24h');
  });

  it('should have correct timeRange options', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    expect(fixture.componentInstance.timeRangeOptions).toEqual([
      '24h',
      '7d',
      '30d',
      '90d',
    ]);
  });

  it('should update timeRange and call loadSummary on timeRange change', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    fixture.componentInstance.onTimeRangeChange('7d');

    expect(fixture.componentInstance.timeRange()).toBe('7d');
    expect(mockDashboardStore.loadSummary).toHaveBeenCalledWith('7d');
  });

  it('should format currency correctly for COP', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    const result = fixture.componentInstance.formatCurrency(1234567);
    expect(result).toBe('$\xa01.234.567,00');
  });

  it('should format currency correctly for zero', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    const result = fixture.componentInstance.formatCurrency(0);
    expect(result).toBe('$\xa00,00');
  });

  it('should expose store state', () => {
    const fixture = TestBed.createComponent(DashboardPageComponent);
    expect(fixture.componentInstance.state).toBeDefined();
  });
});
